export interface EvaluateResponse {
  error?: string
  outputs?: {
    [id: string]: string
  }
}