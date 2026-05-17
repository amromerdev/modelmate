"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { MessageSquare, Lightbulb, BookOpen, Code, Copy, Check, Sparkles, Layers, User, Bot } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface NaturalLanguageExplanationProps {
  modelName: string
  prediction: number
  features: string[]
  featureValues: Record<string, number>
  featureImportance: number[]
  shapValues: number[]
  baseValue: number
}

export function NaturalLanguageExplanation({
  modelName,
  prediction,
  features,
  featureValues,
  featureImportance,
  shapValues,
  baseValue,
}: NaturalLanguageExplanationProps) {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("simple")
  const [explanationLevel, setExplanationLevel] = useState(50)
  const [showTechnicalTerms, setShowTechnicalTerms] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [hoveredTerm, setHoveredTerm] = useState<string | null>(null)

  // Find the most influential features (positive and negative)
  const topPositiveFeatures = shapValues
    .map((value, index) => ({ feature: features[index], value, index }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 2)

  const topNegativeFeatures = shapValues
    .map((value, index) => ({ feature: features[index], value, index }))
    .filter((item) => item.value < 0)
    .sort((a, b) => a.value - b.value)
    .slice(0, 2)

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  // Technical term definitions for hover tooltips
  const technicalTerms = {
    SHAP: "SHapley Additive exPlanations - A method to explain individual predictions based on game theory concepts.",
    "feature importance": "A measure of how much each input variable contributes to the model's predictions.",
    "base value": "The average model output over the training dataset, representing the starting point for SHAP value calculations.",
    prediction: "The numerical output of the model representing the probability or value being estimated.",
    counterfactual: "An explanation showing what changes would be needed to get a different prediction outcome.",
    outcomes: "The possible results predicted by the model (e.g., approved/denied, high/low risk).",
    "positive contribution": "Features pushing the prediction higher than the base value.",
    "negative contribution": "Features pushing the prediction lower than the base value.",
    "feature interaction": "When the combined effect of two features is different than the sum of their individual effects.",
    "feature value": "The input value for a specific feature used in making the prediction.",
  }

  // Custom CSS for technical terms
  const technicalTermStyle = `
    .technical-term {
      text-decoration: underline;
      text-decoration-style: dotted;
      cursor: pointer;
      color: #4f46e5;
      font-weight: 500;
    }
    .technical-term:hover {
      background-color: rgba(79, 70, 229, 0.1);
      border-radius: 2px;
    }
  `;

  // State for previous explanation and alternative explanation
  const [previousExplanation, setPreviousExplanation] = useState<string | null>(null);
  const [showingAlternative, setShowingAlternative] = useState(false);
  const [alternativeExplanation, setAlternativeExplanation] = useState<string | null>(null);

  // Wrap technical terms in span elements for hover explanations
  const wrapTechnicalTerms = (text: string) => {
    if (!showTechnicalTerms) return text;
    
    let wrappedText = text;
    Object.entries(technicalTerms).forEach(([term, definition]) => {
      const regex = new RegExp(`\\b${term}\\b`, 'gi');
      wrappedText = wrappedText.replace(regex, `<span class="technical-term" data-term="${term}">${term}</span>`);
    });
    
    return wrappedText;
  }

  // Helper function to get appropriate explanation based on slider level
  const getExplanationByLevel = () => {
    if (explanationLevel < 33) {
      return simpleExplanation;
    } else if (explanationLevel < 66) {
      return detailedExplanation;
    } else {
      return technicalExplanation;
    }
  }

  // Automatically update the tab based on the explanation level
  useEffect(() => {
    if (explanationLevel < 33) {
      setActiveTab("simple");
    } else if (explanationLevel < 66) {
      setActiveTab("detailed");
    } else {
      setActiveTab("technical");
    }
  }, [explanationLevel]);

  // Generate feature-specific context based on the feature name and value
  const getFeatureContext = (feature: string, value: number) => {
    // Context templates for common features - these would be customized in a real application
    const contexts: Record<string, (value: number) => string> = {
      "Age": (value) => 
        value < 0.3 ? "A younger age profile typically has different risk patterns." :
        value < 0.6 ? "This middle-age range is generally associated with stable risk profiles." :
        "Older age profiles may have different credit or risk behaviors.",
      
      "Income": (value) => 
        value < 0.4 ? "Lower income levels may impact repayment capacity." :
        value < 0.7 ? "This moderate income level suggests reasonable financial stability." :
        "Higher income levels generally indicate stronger financial capacity.",
      
      "Credit Score": (value) => 
        value < 0.4 ? "Lower credit scores indicate higher historical credit risk." :
        value < 0.7 ? "This moderate credit score suggests reasonable past credit management." :
        "Higher credit scores are strong indicators of responsible credit management.",
      
      "Employment Years": (value) => 
        value < 0.3 ? "Shorter employment history may indicate less stability." :
        value < 0.6 ? "This moderate employment history suggests reasonable job stability." :
        "Longer employment history is generally associated with more stable income.",
      
      "Loan Amount": (value) => 
        value < 0.4 ? "Smaller loan amounts typically represent lower absolute risk." :
        value < 0.7 ? "This moderate loan amount balances risk and opportunity." :
        "Larger loan amounts may indicate higher absolute exposure."
    };
    
    // Return context if available for this feature, otherwise a generic message
    const featureKey = Object.keys(contexts).find(key => 
      feature.toLowerCase().includes(key.toLowerCase())
    );
    
    if (featureKey && featureValues[feature] !== undefined) {
      return contexts[featureKey](featureValues[feature]);
    }
    
    // Generic context based on value if no specific template exists
    return value < 0.3 ? 
      `This relatively low value for ${feature} influences the model accordingly.` :
      value < 0.7 ? 
      `This moderate value for ${feature} has a proportional effect on the prediction.` :
      `This relatively high value for ${feature} has a substantial impact on the model's decision.`;
  };

  // Generate explanations at different levels
  const simpleExplanation = `
The ${modelName} model predicted a value of ${prediction.toFixed(2)} (${
    prediction > 0.5 ? "positive outcome" : "negative outcome"
  }).

The most important factors in this prediction were:

${topPositiveFeatures
  .map(
    (item) => `• ${item.feature} (value: ${featureValues[item.feature]?.toFixed(2) || "N/A"}) increased the prediction
  ${getFeatureContext(item.feature, featureValues[item.feature] || 0.5)}`,
  )
  .join("\n\n")}

${topNegativeFeatures
  .map(
    (item) => `• ${item.feature} (value: ${featureValues[item.feature]?.toFixed(2) || "N/A"}) decreased the prediction
  ${getFeatureContext(item.feature, featureValues[item.feature] || 0.5)}`,
  )
  .join("\n\n")}
  `

  const detailedExplanation = `
The ${modelName} model predicted a value of ${prediction.toFixed(2)} (${
    prediction > 0.5 ? "positive outcome" : "negative outcome"
  }).

Starting from a base value of ${baseValue.toFixed(2)}, the following features had the most significant impact:

Positive contributions:
${topPositiveFeatures
  .map(
    (item) =>
      `• ${item.feature} (value: ${featureValues[item.feature]?.toFixed(
        2,
      )} | importance: ${featureImportance[item.index].toFixed(2)})
  - Contributed +${item.value.toFixed(3)} to the prediction
  - This feature pushed the prediction ${((item.value / (prediction - baseValue)) * 100).toFixed(
    0,
  )}% of the way from the base value to the final prediction
  - ${getFeatureContext(item.feature, featureValues[item.feature] || 0.5)}`,
  )
  .join("\n\n")}

Negative contributions:
${topNegativeFeatures
  .map(
    (item) =>
      `• ${item.feature} (value: ${featureValues[item.feature]?.toFixed(
        2,
      )} | importance: ${featureImportance[item.index].toFixed(2)})
  - Contributed ${item.value.toFixed(3)} to the prediction
  - This feature pushed the prediction away from a more ${prediction > 0.5 ? "positive" : "negative"} outcome
  - ${getFeatureContext(item.feature, featureValues[item.feature] || 0.5)}`,
  )
  .join("\n\n")}

Overall, the model ${
    prediction > 0.5
      ? `is confident in its positive prediction, with ${(prediction * 100).toFixed(0)}% certainty`
      : `predicts a negative outcome, with ${((1 - prediction) * 100).toFixed(0)}% certainty`
  }.

What this means for decision-making:
${prediction > 0.75 
  ? "This strong positive prediction suggests high confidence in a favorable outcome."
  : prediction > 0.6
  ? "This moderately positive prediction indicates reasonable confidence in a favorable outcome, but with some caution."
  : prediction > 0.4
  ? "This borderline prediction suggests careful consideration and possibly additional information may be beneficial."
  : "This negative prediction indicates caution is warranted based on the model's assessment."}
  `

  const technicalExplanation = `
# Model Explanation Report for ${modelName}

## Prediction Summary
- Base value: ${baseValue.toFixed(4)}
- Final prediction: ${prediction.toFixed(4)}
- Net contribution: ${(prediction - baseValue).toFixed(4)}
- Classification threshold: 0.5000
- Decision: ${prediction > 0.5 ? "Positive class" : "Negative class"}
- Confidence: ${Math.abs(prediction - 0.5) > 0.3 ? "High" : Math.abs(prediction - 0.5) > 0.15 ? "Moderate" : "Low"}

## SHAP Value Analysis
${features
  .map(
    (feature, index) =>
      `- ${feature}: ${shapValues[index].toFixed(4)} (${shapValues[index] > 0 ? "positive" : "negative"} contribution)`,
  )
  .join("\n")}

## Feature Importance Ranking
${features
  .map((feature, index) => ({ feature, importance: featureImportance[index] }))
  .sort((a, b) => b.importance - a.importance)
  .map((item, index) => `${index + 1}. ${item.feature}: ${item.importance.toFixed(4)}`)
  .join("\n")}

## Feature Values Used for Prediction
${Object.entries(featureValues)
  .map(([feature, value]) => `- ${feature}: ${value.toFixed(4)}`)
  .join("\n")}

## Technical Interpretation
The model's prediction is primarily driven by ${topPositiveFeatures[0]?.feature}, which has a SHAP value of ${topPositiveFeatures[0]?.value.toFixed(
    4,
  )}. This indicates that this feature's value of ${featureValues[topPositiveFeatures[0]?.feature]?.toFixed(
    2,
  )} significantly pushes the prediction higher from the base value.

Conversely, ${topNegativeFeatures[0]?.feature} has a negative SHAP value of ${topNegativeFeatures[0]?.value.toFixed(
    4,
  )}, indicating that its value of ${featureValues[topNegativeFeatures[0]?.feature]?.toFixed(
    2,
  )} pushes the prediction lower.

## Model Uncertainty Assessment
${
  Math.abs(prediction - 0.5) > 0.4 
  ? "The model exhibits high confidence in this prediction, with substantial margin from the decision boundary."
  : Math.abs(prediction - 0.5) > 0.2
  ? "The model shows moderate confidence in this prediction, with reasonable separation from the decision boundary."
  : "The prediction is relatively close to the decision boundary, indicating lower confidence and potential sensitivity to feature variations."
}

## Potential Actions
${
  prediction > 0.5
  ? `To strengthen this positive prediction further, one might consider:
- Improving the ${topNegativeFeatures[0]?.feature} value (current: ${featureValues[topNegativeFeatures[0]?.feature]?.toFixed(2)})
- Further optimizing ${topPositiveFeatures[0]?.feature} (current: ${featureValues[topPositiveFeatures[0]?.feature]?.toFixed(2)})`
  : `To potentially shift this prediction toward a positive outcome, consider:
- Improving the ${topNegativeFeatures[0]?.feature} value (current: ${featureValues[topNegativeFeatures[0]?.feature]?.toFixed(2)})
- Enhancing ${topPositiveFeatures[0]?.feature} (current: ${featureValues[topPositiveFeatures[0]?.feature]?.toFixed(2)})`
}

## Feature Interactions
The interaction between these features, particularly between ${topPositiveFeatures[0]?.feature} and ${
    topNegativeFeatures[0]?.feature
  }, may also influence the prediction beyond their individual contributions. Higher-order effects should be considered for a complete understanding of this prediction.

## Model Monitoring Indicators
- Prediction distance from decision boundary: ${Math.abs(prediction - 0.5).toFixed(4)}
- Top feature contribution ratio: ${(topPositiveFeatures[0]?.value / (prediction - baseValue)).toFixed(2)}
- Feature diversity score: ${(1 - Math.max(...featureImportance) / featureImportance.reduce((a, b) => a + b, 0)).toFixed(2)}
  `

  // Chat-style explanation
  const chatExplanation = [
    {
      role: "user",
      content: `Can you explain why the model predicted ${prediction.toFixed(2)} for this instance?`,
    },
    {
      role: "assistant",
      content: `I'd be happy to explain the prediction! The model predicted a value of ${prediction.toFixed(2)}, which is a ${
        prediction > 0.5 ? "positive" : "negative"
      } outcome.

Let me break down the key factors:

1️⃣ The most influential feature was **${topPositiveFeatures[0]?.feature}** with a value of ${featureValues[
        topPositiveFeatures[0]?.feature
      ]?.toFixed(2)}. This feature strongly pushed the prediction ${
        prediction > 0.5 ? "toward the positive outcome" : "higher, but not enough for a positive outcome"
      }.
   ${getFeatureContext(topPositiveFeatures[0]?.feature, featureValues[topPositiveFeatures[0]?.feature] || 0.5)}

2️⃣ Another important positive factor was **${topPositiveFeatures[1]?.feature}** with a value of ${featureValues[
        topPositiveFeatures[1]?.feature
      ]?.toFixed(2)}.
   ${getFeatureContext(topPositiveFeatures[1]?.feature, featureValues[topPositiveFeatures[1]?.feature] || 0.5)}

3️⃣ Working against these was **${topNegativeFeatures[0]?.feature}** with a value of ${featureValues[
        topNegativeFeatures[0]?.feature
      ]?.toFixed(2)}, which pushed the prediction lower.
   ${getFeatureContext(topNegativeFeatures[0]?.feature, featureValues[topNegativeFeatures[0]?.feature] || 0.5)}

The model started with a base value of ${baseValue.toFixed(2)} and the various features adjusted this to reach the final prediction of ${prediction.toFixed(2)}.

${
  Math.abs(prediction - 0.5) > 0.3 
  ? `The model is quite confident in this prediction, being significantly ${prediction > 0.5 ? "above" : "below"} the decision threshold of 0.5.`
  : `This prediction is relatively close to the decision threshold of 0.5, suggesting some uncertainty in the model's decision.`
}

Would you like me to explain any specific part in more detail?`,
    },
    {
      role: "user",
      content: `How does the model use ${topPositiveFeatures[0]?.feature} to make its prediction?`,
    },
    {
      role: "assistant",
      content: `Great question! Here's how the model uses **${topPositiveFeatures[0]?.feature}** in its prediction:

The model has learned that ${topPositiveFeatures[0]?.feature} is a strong indicator for the outcome, with an overall importance score of ${featureImportance[
        topPositiveFeatures[0]?.index
      ]?.toFixed(2)} (out of 1.0).

For this specific prediction:
- The value of ${topPositiveFeatures[0]?.feature} was **${featureValues[topPositiveFeatures[0]?.feature]?.toFixed(2)}**
- This contributed **+${topPositiveFeatures[0]?.value.toFixed(3)}** to the prediction
- Starting from a base value of ${baseValue.toFixed(2)}, this feature alone pushed the prediction about ${(
        (topPositiveFeatures[0]?.value / (prediction - baseValue)) * 100
      ).toFixed(0)}% of the way to the final result

${
  featureValues[topPositiveFeatures[0]?.feature] > 0.7
    ? "Since this value is quite high, the model strongly associates it with a positive outcome."
    : featureValues[topPositiveFeatures[0]?.feature] > 0.3
      ? "This moderate value has a positive but not overwhelming effect on the prediction."
      : "Even though this value is relatively low, it still contributes positively based on the model's learned patterns."
}

The model works by assigning SHAP values to each feature. These values represent how much each feature pushes the prediction away from the baseline. ${topPositiveFeatures[0]?.feature} has a positive SHAP value of ${topPositiveFeatures[0]?.value.toFixed(3)}, meaning it pushes toward a ${prediction > 0.5 ? "positive" : "higher"} outcome.

Would you like to know:
1. How changing this feature might affect the prediction?
2. How this feature compares to others in importance?
3. Why the model considers this feature important based on the dataset?`,
    },
    {
      role: "user",
      content: `How would changing this feature affect the prediction?`,
    },
    {
      role: "assistant",
      content: `Great question about how changing **${topPositiveFeatures[0]?.feature}** would affect the prediction!

Here's a sensitivity analysis:

Currently: 
- ${topPositiveFeatures[0]?.feature} value: **${featureValues[topPositiveFeatures[0]?.feature]?.toFixed(2)}**
- Prediction: **${prediction.toFixed(2)}**

If we decrease this value:
- If decreased to ${Math.max(0, featureValues[topPositiveFeatures[0]?.feature] - 0.2).toFixed(2)}:
  - Prediction would drop by approximately ${(topPositiveFeatures[0]?.value * 0.4).toFixed(2)}
  - New prediction would be around ${Math.max(0, Math.min(1, prediction - topPositiveFeatures[0]?.value * 0.4)).toFixed(2)}
  - This ${prediction - topPositiveFeatures[0]?.value * 0.4 > 0.5 ? "would still result in a positive outcome" : "would change the outcome to negative"}

If we increase this value:
- If increased to ${Math.min(1, featureValues[topPositiveFeatures[0]?.feature] + 0.2).toFixed(2)}:
  - Prediction would rise by approximately ${(topPositiveFeatures[0]?.value * 0.4).toFixed(2)}
  - New prediction would be around ${Math.max(0, Math.min(1, prediction + topPositiveFeatures[0]?.value * 0.4)).toFixed(2)}
  - This would ${prediction > 0.5 ? "strengthen the positive outcome" : prediction + topPositiveFeatures[0]?.value * 0.4 > 0.5 ? "change the outcome to positive" : "increase the prediction but still result in a negative outcome"}

The relationship isn't always linear in complex models, but this gives you a reasonable estimate. ${topPositiveFeatures[0]?.feature} has substantial leverage on the model's prediction, especially when considering its interaction with other features.

Would you like to know how other features could be changed to affect the prediction, or would you prefer more details on a different aspect of the model?`,
    },
  ]

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <MessageSquare className="mr-2 h-5 w-5" /> Natural Language Explanation
        </CardTitle>
        <CardDescription>Understanding your model's prediction in plain language</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label htmlFor="explanation-level">Explanation Detail Level</Label>
            <span className="text-sm">
              {explanationLevel < 33 ? "Simple" : explanationLevel < 66 ? "Detailed" : "Technical"}
            </span>
          </div>
          <Slider
            id="explanation-level"
            min={0}
            max={100}
            step={1}
            value={[explanationLevel]}
            onValueChange={(value) => setExplanationLevel(value[0])}
          />
        </div>

        <div className="flex items-center space-x-2">
          <Switch id="show-technical-terms" checked={showTechnicalTerms} onCheckedChange={setShowTechnicalTerms} />
          <Label htmlFor="show-technical-terms">Include technical ML terminology</Label>
        </div>

        {showTechnicalTerms && hoveredTerm && (
          <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-md border border-yellow-200 dark:border-yellow-800 text-sm animate-in fade-in">
            <span className="font-medium">{hoveredTerm}:</span> {technicalTerms[hoveredTerm as keyof typeof technicalTerms]}
          </div>
        )}

        <style dangerouslySetInnerHTML={{ __html: technicalTermStyle }} />

        <Tabs defaultValue="simple" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid grid-cols-4">
            <TabsTrigger value="simple">Simple</TabsTrigger>
            <TabsTrigger value="detailed">Detailed</TabsTrigger>
            <TabsTrigger value="technical">Technical</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
          </TabsList>

          <TabsContent value="simple" className="space-y-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg relative">
              <div 
                className="whitespace-pre-wrap font-sans text-sm"
                dangerouslySetInnerHTML={{ __html: wrapTechnicalTerms(simpleExplanation) }}
                onClick={(e) => {
                  if ((e.target as HTMLElement).classList.contains('technical-term')) {
                    setHoveredTerm((e.target as HTMLElement).getAttribute('data-term'));
                  } else {
                    setHoveredTerm(null);
                  }
                }}
              />
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
                onClick={() => handleCopy("simple", simpleExplanation)}
              >
                {copied === "simple" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-start">
                <Lightbulb className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-1">Simple Explanation</h4>
                  <p className="text-blue-700 dark:text-blue-300 text-sm">
                    This explanation focuses on the most important factors that influenced the prediction, using
                    everyday language without technical details. It's ideal for sharing with stakeholders who don't have
                    a technical background.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="detailed" className="space-y-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg relative">
              <div 
                className="whitespace-pre-wrap font-sans text-sm"
                dangerouslySetInnerHTML={{ __html: wrapTechnicalTerms(detailedExplanation) }}
                onClick={(e) => {
                  if ((e.target as HTMLElement).classList.contains('technical-term')) {
                    setHoveredTerm((e.target as HTMLElement).getAttribute('data-term'));
                  } else {
                    setHoveredTerm(null);
                  }
                }}
              />
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
                onClick={() => handleCopy("detailed", detailedExplanation)}
              >
                {copied === "detailed" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-start">
                <BookOpen className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-1">Detailed Explanation</h4>
                  <p className="text-blue-700 dark:text-blue-300 text-sm">
                    This explanation provides more context about how each feature contributes to the prediction,
                    including specific values and their relative importance. It's suitable for analysts and
                    decision-makers who want to understand the reasoning behind the model's output.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="technical" className="space-y-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg relative">
              <div 
                className="whitespace-pre-wrap font-mono text-sm"
                dangerouslySetInnerHTML={{ __html: wrapTechnicalTerms(technicalExplanation) }}
                onClick={(e) => {
                  if ((e.target as HTMLElement).classList.contains('technical-term')) {
                    setHoveredTerm((e.target as HTMLElement).getAttribute('data-term'));
                  } else {
                    setHoveredTerm(null);
                  }
                }}
              />
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-8 w-8 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
                onClick={() => handleCopy("technical", technicalExplanation)}
              >
                {copied === "technical" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-start">
                <Code className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-1">Technical Explanation</h4>
                  <p className="text-blue-700 dark:text-blue-300 text-sm">
                    This explanation includes technical details about SHAP values, feature importance rankings, and
                    precise numerical contributions. It's designed for data scientists and ML engineers who need to
                    deeply understand and potentially debug the model's behavior.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="chat" className="space-y-4">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
              <div className="space-y-4">
                {chatExplanation.map((message, index) => (
                  <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`flex items-start max-w-[80%] ${
                        message.role === "user"
                          ? "bg-blue-500 text-white rounded-l-lg rounded-tr-lg"
                          : "bg-white dark:bg-gray-700 rounded-r-lg rounded-tl-lg border border-gray-200 dark:border-gray-600"
                      } p-3`}
                    >
                      <div className="flex-shrink-0 mr-2">
                        {message.role === "user" ? (
                          <User className="h-5 w-5" />
                        ) : (
                          <Bot className="h-5 w-5 text-blue-500 dark:text-blue-400" />
                        )}
                      </div>
                      <div 
                        className="text-sm whitespace-pre-wrap"
                        dangerouslySetInnerHTML={{ 
                          __html: message.role === "assistant" 
                            ? wrapTechnicalTerms(message.content) 
                            : message.content 
                        }}
                        onClick={(e) => {
                          if ((e.target as HTMLElement).classList.contains('technical-term')) {
                            setHoveredTerm((e.target as HTMLElement).getAttribute('data-term'));
                          } else {
                            setHoveredTerm(null);
                          }
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 flex flex-col space-y-2">
                <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Ask another question:</h4>
                <div className="flex space-x-2">
                  {[
                    "How reliable is this prediction?",
                    "What could change the outcome?",
                    "Compare to similar cases"
                  ].map((question, idx) => (
                    <Button 
                      key={idx} 
                      variant="outline" 
                      size="sm"
                      className="text-xs"
                      onClick={() => {
                        // In a full implementation, this would generate a new response
                        // based on the selected question
                        toast({
                          title: "Question selected",
                          description: `You asked: "${question}"`,
                          duration: 3000,
                        });
                      }}
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-start">
                <Sparkles className="h-5 w-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-1">Conversational Explanation</h4>
                  <p className="text-blue-700 dark:text-blue-300 text-sm">
                    This chat-style explanation presents the information in a more interactive and conversational
                    format. It's great for users who prefer a dialogue-based approach to understanding the model's
                    decision-making process. Click the sample questions below to explore different aspects of the prediction.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-between">
          <Button 
            variant="outline" 
            className="flex items-center"
            onClick={() => {
              // Save current explanation before switching
              setPreviousExplanation(getExplanationByLevel());
              toast({
                title: "Explanation Saved",
                description: "You can now compare with this baseline explanation.",
                duration: 3000,
              });
            }}
          >
            <Layers className="mr-2 h-4 w-4" /> 
            {previousExplanation ? "Compare with Saved Explanation" : "Save Current Explanation"}
          </Button>
          <Button 
            className="flex items-center"
            onClick={() => {
              // Generate a slightly different explanation with emphasis on different features
              setShowingAlternative(!showingAlternative);
              
              if (!alternativeExplanation) {
                // Shuffle the feature importance a bit to create an alternative view
                const altExplanation = `
Alternative Explanation for ${modelName} prediction:

This ${prediction > 0.5 ? "positive" : "negative"} prediction (${prediction.toFixed(2)}) can also be understood by looking at:

1. The ${topNegativeFeatures[0]?.feature} value of ${featureValues[topNegativeFeatures[0]?.feature]?.toFixed(2)} 
   - Despite being a negative contributor, its effect was outweighed by positive factors

2. The interaction between ${topPositiveFeatures[0]?.feature} and ${topPositiveFeatures[1]?.feature}
   - Together these features have a stronger impact than they would individually

3. Comparing to similar profiles:
   - Other instances with similar ${topPositiveFeatures[0]?.feature} values typically have 
     ${prediction > 0.7 ? "strongly positive" : prediction > 0.3 ? "moderately positive" : "slightly negative"} outcomes
                `;
                setAlternativeExplanation(altExplanation);
              }
              
              toast({
                title: showingAlternative ? "Showing Standard Explanation" : "Showing Alternative Perspective",
                description: showingAlternative 
                  ? "Returned to the primary explanation view" 
                  : "This alternative emphasizes different aspects of the same prediction",
                duration: 3000,
              });
            }}
          >
            <Sparkles className="mr-2 h-4 w-4" /> 
            {showingAlternative ? "Show Standard Explanation" : "Generate Alternative Explanation"}
          </Button>
        </div>
        
        {previousExplanation && !showingAlternative && (
          <div className="mt-4 p-4 border border-blue-200 dark:border-blue-800 rounded-lg bg-blue-50 dark:bg-blue-900/10">
            <h3 className="font-medium text-blue-800 dark:text-blue-300 mb-2 flex items-center">
              <Layers className="h-4 w-4 mr-2" /> Comparison with Saved Explanation
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-1 text-blue-700 dark:text-blue-400">Current Explanation</h4>
                <div className="bg-white dark:bg-gray-800 p-3 rounded-md text-xs whitespace-pre-wrap">
                  {getExplanationByLevel().split('\n').slice(0, 5).join('\n')}...
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1 text-blue-700 dark:text-blue-400">Saved Explanation</h4>
                <div className="bg-white dark:bg-gray-800 p-3 rounded-md text-xs whitespace-pre-wrap">
                  {previousExplanation.split('\n').slice(0, 5).join('\n')}...
                </div>
              </div>
            </div>
          </div>
        )}
        
        {showingAlternative && alternativeExplanation && (
          <div className="mt-4 p-4 border border-purple-200 dark:border-purple-800 rounded-lg bg-purple-50 dark:bg-purple-900/10">
            <h3 className="font-medium text-purple-800 dark:text-purple-300 mb-2 flex items-center">
              <Sparkles className="h-4 w-4 mr-2" /> Alternative Explanation
            </h3>
            <div 
              className="bg-white dark:bg-gray-800 p-3 rounded-md text-sm whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: wrapTechnicalTerms(alternativeExplanation) }}
              onClick={(e) => {
                if ((e.target as HTMLElement).classList.contains('technical-term')) {
                  setHoveredTerm((e.target as HTMLElement).getAttribute('data-term'));
                } else {
                  setHoveredTerm(null);
                }
              }}
            ></div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
