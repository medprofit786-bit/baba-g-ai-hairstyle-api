
export interface Env {
  AI: {
    run(
      model: string,
      inputs: Record<string, unknown>
    ): Promise<unknown>;
  };
}

export interface FaceAnalysisRequest {
  image: string;
}

export interface HaircutRecommendation {
  style_name: string;
  description: string;
  reason: string;
  top_length: string;
  sides_and_back: string;
  styling: string;
  maintenance: string;
}

export interface FaceAnalysisResult {
  success: boolean;
  face_analysis: {
    face_shape: string;
    confidence: "low" | "medium" | "high";
    visible_features: {
      forehead: string;
      cheekbones: string;
      jawline: string;
      chin: string;
      hairline: string;
    };
  };
  hair_analysis: {
    current_style: string;
    length: string;
    texture: string;
    density: string;
    volume: string;
  };
  top_recommendation: HaircutRecommendation;
  other_recommendations: HaircutRecommendation[];
  limitations: string[];
}
