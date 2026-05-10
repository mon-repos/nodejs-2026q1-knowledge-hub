import { Injectable, OnModuleInit } from '@nestjs/common';
import { QdrantClient } from '@qdrant/js-client-rest';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { ArticleStatus } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { RagSearchDto } from './dto/rag-search.dto';
import { RagChatDto } from './dto/rag-chat.dto';
import { NotFoundError } from 'src/common/errors/app.error';

@Injectable()
export class RagService implements OnModuleInit {
  private readonly vectordb: QdrantClient;
  private readonly ragChunkSize: number;
  private readonly ragChunkOverlap: number;
  private readonly ragVectorCollection: string;
  private readonly ragVectorDbUrl: string;
  private readonly geminiEmbeddingModel: string;
  private readonly ragVectorSize: number;
  private readonly gemini: GoogleGenAI;
  private readonly geminiModel: string;

  constructor(
    private readonly config: ConfigService,
    private readonly prismaService: PrismaService,
  ) {
    this.ragChunkSize = Number(
      this.config.get<string>('RAG_CHUNK_SIZE') ?? '800',
    );
    this.ragChunkOverlap = Number(
      this.config.get<string>('RAG_CHUNK_OVERLAP') ?? '200',
    );
    this.ragVectorCollection = this.config.getOrThrow<string>(
      'RAG_VECTOR_COLLECTION',
    );
    this.ragVectorDbUrl = this.config.getOrThrow<string>('RAG_VECTOR_DB_URL');
    this.geminiEmbeddingModel = this.config.getOrThrow<string>(
      'GEMINI_EMBEDDING_MODEL',
    );
    this.ragVectorSize = 768;
    this.vectordb = new QdrantClient({ url: this.ragVectorDbUrl });
    this.gemini = new GoogleGenAI({
      apiKey: this.config.getOrThrow<string>('GEMINI_API_KEY'),
    });
    this.geminiModel = this.config.getOrThrow<string>('GEMINI_MODEL');
  }

  async onModuleInit() {
    const availableCollections = await this.vectordb.getCollections();
    if (
      availableCollections.collections.findIndex(
        (item) => item.name === this.ragVectorCollection,
      ) === -1
    ) {
      await this.vectordb.createCollection(this.ragVectorCollection, {
        vectors: {
          size: this.ragVectorSize,
          distance: 'Cosine',
        },
      });
    }
  }

  async index(onlyPublished: boolean, articleIds: string[] | null) {
    const articlesToIndex = await this.prismaService.article.findMany({
      where: {
        ...(onlyPublished ? { status: ArticleStatus.published } : {}),
        ...(articleIds?.length ? { id: { in: articleIds } } : {}),
      },
      include: {
        tags: {
          select: {
            name: true,
          },
        },
        category: {
          select: {
            name: true,
            id: true,
          },
        },
      },
    });

    const chunksToIndex = [];

    for (const article of articlesToIndex) {
      let currentChunkStartIndex = 0;
      let chunkIndex = 0;
      while (currentChunkStartIndex < article.content.length) {
        const currentChunkLength =
          article.content.length - currentChunkStartIndex < this.ragChunkSize
            ? article.content.length - currentChunkStartIndex
            : this.ragChunkSize;

        const chunkText = article.content.slice(
          currentChunkStartIndex,
          currentChunkStartIndex + currentChunkLength,
        );

        const currentChunk = {
          id: crypto.randomUUID(),
          articleId: article.id,
          articleTitle: article.title,
          articleStatus: article.status,
          articleCategoryName: article.category?.name ?? null,
          articleCategoryId: article.category?.id ?? null,
          chunkText,
          chunkIndex,
          startIndex: currentChunkStartIndex,
          endIndex: currentChunkStartIndex + currentChunkLength,
          tags: article.tags.map((tag) => tag.name),
        };

        chunksToIndex.push(currentChunk);

        chunkIndex++;

        currentChunkStartIndex =
          currentChunkStartIndex + currentChunkLength < article.content.length
            ? currentChunkStartIndex + currentChunkLength - this.ragChunkOverlap
            : currentChunkStartIndex + currentChunkLength;
      }
    }

    if (chunksToIndex.length < 1) {
      return {
        indexedArticles: articlesToIndex.length,
        indexedChunks: 0,
        vectorCollection: this.ragVectorCollection,
      };
    }

    const embeddingsResult = await this.gemini.models.embedContent({
      model: this.geminiEmbeddingModel,
      contents: chunksToIndex.map((chunk) => chunk.chunkText),
      config: {
        outputDimensionality: this.ragVectorSize,
      },
    });

    const embeddings = embeddingsResult.embeddings;

    await this.deleteChunks(articleIds);

    await this.vectordb.upsert(this.ragVectorCollection, {
      wait: true,
      points: chunksToIndex.map((chunk, index) => {
        return {
          id: chunk.id,
          vector: embeddings[index].values,
          payload: {
            articleId: chunk.articleId,
            articleTitle: chunk.articleTitle,
            articleStatus: chunk.articleStatus,
            articleCategoryName: chunk.articleCategoryName,
            articleCategoryId: chunk.articleCategoryId,
            chunkText: chunk.chunkText,
            chunkIndex: chunk.chunkIndex,
            startIndex: chunk.startIndex,
            endIndex: chunk.endIndex,
            tags: chunk.tags,
          },
        };
      }),
    });

    return {
      indexedArticles: articlesToIndex.length,
      indexedChunks: chunksToIndex.length,
      vectorCollection: this.ragVectorCollection,
    };
  }

  async search(dto: RagSearchDto) {
    const queryVectorsResult = await this.gemini.models.embedContent({
      model: this.geminiEmbeddingModel,
      contents: [dto.query],
      config: {
        outputDimensionality: this.ragVectorSize,
      },
    });

    const queryVector = queryVectorsResult.embeddings[0].values;

    const queryMust = [];

    if (dto.articleStatus)
      queryMust.push({
        key: 'articleStatus',
        match: { value: dto.articleStatus },
      });

    if (dto.categoryId)
      queryMust.push({
        key: 'articleCategoryId',
        match: { value: dto.categoryId },
      });

    if (dto.tags?.length)
      queryMust.push({
        key: 'tags',
        match: { any: dto.tags },
      });

    const similarEmbeddings = await this.vectordb.query(
      this.ragVectorCollection,
      {
        query: queryVector,
        limit: dto.limit,
        with_payload: true,
        filter: queryMust.length ? { must: queryMust } : undefined,
      },
    );
    return {
      results: similarEmbeddings.points.map((item) => {
        return {
          articleId: item.payload.articleId,
          articleTitle: item.payload.articleTitle,
          chunk: item.payload.chunkText,
          similarity: item.score,
        };
      }),
    };
  }

  async chat(dto: RagChatDto) {
    const similarEmbeddings = await this.search({
      query: dto.question,
      limit: 5,
    });

    const questionContext = similarEmbeddings.results
      .map((item, index) => {
        return `
        Source #${index + 1}
        Article title: ${item.articleTitle}
        Similarity: ${item.similarity}
        Chunk: ${item.chunk}
        `;
      })
      .join('\n');

    const prompt = `
    You are RAG AI assistant.

    Answer the user question using only the provided context.
    If the answer is not strictly present at the context, give a generalized answer basing on the context. 
    If there are not enough facts in the context even for a generalized answer, just say that.
    Don't invent facts.
    
    User question:
    ${dto.question}
    
    Context:
    ${questionContext}
    `;

    const geminiResponse = await this.gemini.models.generateContent({
      model: this.geminiModel,
      contents: prompt,
    });

    const conversationId = dto.conversationId ?? crypto.randomUUID();

    return {
      answer: geminiResponse.text,
      sources: similarEmbeddings.results.map((item) => ({
        articleId: item.articleId,
        articleTitle: item.articleTitle,
        relevantChunk: item.chunk,
      })),
      conversationId,
    };
  }

  async delete(articleId: string) {
    const article = await this.prismaService.article.findUnique({
      where: {
        id: articleId,
      },
    });
    if (!article) throw new NotFoundError('Article not found');

    const isChunkExist = await this.isArticleIndexed(articleId);
    if (!isChunkExist)
      throw new NotFoundError('Indexes of the article not found');

    await this.deleteChunks([articleId]);
  }

  async deleteChunks(articleIds: string[] | null) {
    if (articleIds !== null) {
      await this.vectordb.delete(this.ragVectorCollection, {
        wait: true,
        filter: {
          must: [
            {
              key: 'articleId',
              match: { any: articleIds },
            },
          ],
        },
      });
    } else {
      await this.vectordb.deleteCollection(this.ragVectorCollection);

      await this.vectordb.createCollection(this.ragVectorCollection, {
        vectors: {
          size: this.ragVectorSize,
          distance: 'Cosine',
        },
      });
    }
  }

  async isArticleIndexed(articleId: string) {
    const result = await this.vectordb.scroll(this.ragVectorCollection, {
      filter: {
        must: [
          {
            key: 'articleId',
            match: {
              value: articleId,
            },
          },
        ],
      },
      limit: 1,
      with_payload: false,
      with_vector: false,
    });

    return result.points.length > 0;
  }

  async updateIndexMetadata(articleId) {
    const article = await this.prismaService.article.findUnique({
      where: { id: articleId },
      include: {
        tags: {
          select: {
            name: true,
          },
        },
        category: {
          select: {
            name: true,
            id: true,
          },
        },
      },
    });

    if (!article) return;

    await this.vectordb.setPayload(this.ragVectorCollection, {
      wait: true,
      payload: {
        articleTitle: article.title,
        articleStatus: article.status,
        articleCategoryName: article.category?.name ?? null,
        articleCategoryId: article.category?.id ?? null,
        tags: article.tags.map((tag) => tag.name),
      },
      filter: {
        must: [
          {
            key: 'articleId',
            match: {
              value: articleId,
            },
          },
        ],
      },
    });
  }
}
