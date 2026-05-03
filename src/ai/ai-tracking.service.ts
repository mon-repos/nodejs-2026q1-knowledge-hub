import { Injectable } from '@nestjs/common';

type AiEndpoint = 'analyze' | 'summarize' | 'translate';

@Injectable()
export class AiTrackingService {
  private totalRequests = 0;
  private tokenUsage = 0;
  private requestsByEndpoint = {
    analyze: 0,
    summarize: 0,
    translate: 0,
  };

  increase(endpoint: AiEndpoint, tokens = 0): void {
    this.totalRequests++;
    this.requestsByEndpoint[endpoint]++;
    this.tokenUsage += tokens;
  }

  usageStat() {
    return {
      totalRequests: this.totalRequests,
      ...this.requestsByEndpoint,
      tokenUsage: this.tokenUsage,
    };
  }
}
