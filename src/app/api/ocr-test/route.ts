import { NextRequest, NextResponse } from "next/server";

// Google Vision API endpoint with API key
const GOOGLE_VISION_API_URL =
  "https://vision.googleapis.com/v1/images:annotate";

interface VisionApiRequest {
  requests: Array<{
    image: {
      content: string;
    };
    features: Array<{
      type: string;
      maxResults?: number;
    }>;
    imageContext?: {
      languageHints?: string[];
    };
  }>;
}

interface TextAnnotation {
  locale?: string;
  description: string;
  boundingPoly?: {
    vertices: Array<{ x: number; y: number }>;
  };
}

interface VisionApiResponse {
  responses: Array<{
    textAnnotations?: TextAnnotation[];
    fullTextAnnotation?: {
      text: string;
      pages: Array<{
        blocks: Array<{
          paragraphs: Array<{
            words: Array<{
              symbols: Array<{
                text: string;
              }>;
            }>;
          }>;
        }>;
      }>;
    };
    error?: {
      code: number;
      message: string;
    };
  }>;
}

export async function POST(request: NextRequest) {
  try {
    // Get the API key from environment variable
    const apiKey = process.env.GOOGLE_VISION_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: "Google Vision API key is not configured",
          message:
            "Please set GOOGLE_VISION_API_KEY in your environment variables",
        },
        { status: 500 }
      );
    }

    // Parse the request body
    const body = await request.json();
    const { image, languageHints } = body;

    if (!image) {
      return NextResponse.json(
        {
          success: false,
          error: "No image provided",
          message: "Please provide a base64-encoded image in the request body",
        },
        { status: 400 }
      );
    }

    // Remove the data URL prefix if present (e.g., "data:image/png;base64,")
    const base64Image = image.replace(/^data:image\/\w+;base64,/, "");

    // Prepare the request to Google Vision API
    const visionRequest: VisionApiRequest = {
      requests: [
        {
          image: {
            content: base64Image,
          },
          features: [
            {
              type: "TEXT_DETECTION",
            },
            {
              type: "DOCUMENT_TEXT_DETECTION",
            },
          ],
          imageContext: languageHints ? { languageHints } : undefined,
        },
      ],
    };

    // Make the request to Google Vision API
    const response = await fetch(`${GOOGLE_VISION_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(visionRequest),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        {
          success: false,
          error: "Google Vision API request failed",
          details: errorData,
        },
        { status: response.status }
      );
    }

    const visionResponse: VisionApiResponse = await response.json();

    // Check for errors in the response
    if (visionResponse.responses[0]?.error) {
      return NextResponse.json(
        {
          success: false,
          error: "Google Vision API returned an error",
          details: visionResponse.responses[0].error,
        },
        { status: 400 }
      );
    }

    // Extract the detected text
    const textAnnotations = visionResponse.responses[0]?.textAnnotations || [];
    const fullTextAnnotation = visionResponse.responses[0]?.fullTextAnnotation;

    // The first annotation contains the entire detected text
    const fullText = textAnnotations[0]?.description || "";

    // Individual text blocks with their positions
    const textBlocks = textAnnotations.slice(1).map((annotation) => ({
      text: annotation.description,
      boundingBox: annotation.boundingPoly?.vertices || [],
    }));

    return NextResponse.json({
      success: true,
      data: {
        fullText,
        textBlocks,
        fullTextAnnotation: fullTextAnnotation || null,
        rawResponse: visionResponse,
      },
    });
  } catch (error) {
    console.error("OCR Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}

// GET endpoint for testing the API configuration
export async function GET() {
  const apiKey = process.env.GOOGLE_VISION_API_KEY;

  return NextResponse.json({
    configured: !!apiKey,
    message: apiKey
      ? "Google Vision API key is configured. Use POST to submit an image for OCR."
      : "Google Vision API key is not configured. Please set GOOGLE_VISION_API_KEY in your environment variables.",
    usage: {
      method: "POST",
      body: {
        image: "base64-encoded image string",
        languageHints: '(optional) array of language codes, e.g., ["en", "id"]',
      },
    },
  });
}
