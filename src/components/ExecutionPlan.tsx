import { useState, useEffect } from "react";
import { ArrowLeft, CheckCircle, FileText, Target, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ExecutionPlanProps {
  onBack: () => void;
  analysisResult?: string;
}

export function ExecutionPlan({ onBack, analysisResult }: ExecutionPlanProps) {
  const [thinkingLogs, setThinkingLogs] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Parse crew output to get structured data
  const parseCrewOutput = () => {
    if (!analysisResult) return null;
    try {
      const parsedResult = JSON.parse(analysisResult);
      if (parsedResult.agent_outputs) {
        return parsedResult;
      }
      return null;
    } catch (e) {
      console.log('Failed to parse crew output:', e);
      return null;
    }
  };

  // Extract execution analysis from results
  const extractExecutionAnalysis = () => {
    if (!analysisResult) return '';

    // First try to get structured output
    const structuredOutput = parseCrewOutput();
    if (structuredOutput && structuredOutput.agent_outputs.execution_planning) {
      return structuredOutput.agent_outputs.execution_planning.output;
    }

    // Fallback to original parsing
    const lines = analysisResult.split('\n');
    const executionSection = lines.findIndex(line => 
      line.toLowerCase().includes('execution plan') || 
      line.toLowerCase().includes('execution') ||
      line.toLowerCase().includes('trade execution')
    );

    if (executionSection === -1) return '';

    const relevantLines = lines.slice(executionSection);
    const endIndex = relevantLines.findIndex((line, index) => 
      index > 0 && (line.toLowerCase().includes('risk management') || 
                   line.toLowerCase().includes('risk assessment'))
    );

    return endIndex > 0 
      ? relevantLines.slice(0, endIndex).join('\n')
      : relevantLines.join('\n');
  };

  // Extract execution suggestions
  const extractSuggestions = () => {
    if (!analysisResult) return [];

    // First try to get structured output
    const structuredOutput = parseCrewOutput();
    if (structuredOutput && structuredOutput.agent_outputs.execution_planning) {
      const executionOutput = structuredOutput.agent_outputs.execution_planning.output;
      
      // Try to parse as JSON first (since execution_planning often returns JSON)
      try {
        const executionData = JSON.parse(executionOutput);
        const suggestions = [];
        
        // Extract key-value pairs from JSON
        Object.entries(executionData).forEach(([key, value]) => {
          if (typeof value === 'object' && value !== null) {
            // Handle nested objects
            Object.entries(value).forEach(([subKey, subValue]) => {
              suggestions.push(`**${key} - ${subKey}**: ${subValue}`);
            });
          } else {
            suggestions.push(`**${key}**: ${value}`);
          }
        });
        
        return suggestions.slice(0, 8);
      } catch (e) {
        // If not JSON, treat as text and extract suggestions
        const lines = executionOutput.split('\n');
        const suggestions = [];
        
        lines.forEach(line => {
          if (line.trim().length > 10 && 
              (line.includes('-') || line.includes('*') || line.includes(':') || line.includes('**'))) {
            suggestions.push(line.trim());
          }
        });
        
        return suggestions.slice(0, 8);
      }
    }

    // Fallback to original parsing
    const lines = analysisResult.split('\n');
    const suggestions = [];

    // Find execution-related section
    const executionSectionStart = lines.findIndex(line => 
      line.toLowerCase().includes('execution') || 
      line.toLowerCase().includes('trading plan') ||
      line.toLowerCase().includes('recommendation')
    );

    if (executionSectionStart === -1) {
      // Fallback: look for lines with execution keywords
      const suggestionKeywords = [
        'suggest', 'recommend', 'execute', 'entry', 'exit', 'position', 'order',
        'buy', 'sell', 'limit', 'market', 'stop', 'target', 'maximum potential loss',
        'risk calculation', 'stop-loss level', 'risk-reward ratio'
      ];

      lines.forEach(line => {
        const lowerLine = line.toLowerCase();
        if (suggestionKeywords.some(keyword => lowerLine.includes(keyword)) && 
            line.trim().length > 10) {
          suggestions.push(line.trim());
        }
      });
    } else {
      // Extract from execution section
      const executionLines = lines.slice(executionSectionStart, executionSectionStart + 20);
      executionLines.forEach(line => {
        if (line.trim().length > 10 && 
            (line.includes('-') || line.includes('*') || line.includes(':'))) {
          suggestions.push(line.trim());
        }
      });
    }

    return suggestions.slice(0, 8); // Return top 8 suggestions
  };

  // Helper function to render formatted line with inline markdown
  const renderFormattedLine = (text: string, className: string = "text-muted-foreground leading-relaxed") => {
    let formattedText = text;
    
    // Parse **bold** text for inline formatting
    formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Parse *italic* text
    formattedText = formattedText.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Parse `code` text
    formattedText = formattedText.replace(/`(.*?)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-xs">$1</code>');
    
    // Parse ~~strikethrough~~ text
    formattedText = formattedText.replace(/~~(.*?)~~/g, '<del>$1</del>');
    
    return (
      <span 
        className={className}
        dangerouslySetInnerHTML={{ __html: formattedText }}
      />
    );
  };

  // Format suggestion text with markdown parsing
  const formatSuggestionText = (text: string) => {
    // Handle inline markdown formatting
    let formattedText = text;
    
    // Parse **bold** text
    formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Parse *italic* text
    formattedText = formattedText.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Parse ### headers
    formattedText = formattedText.replace(/^###\s*(.*?)$/gm, '<h4 class="font-semibold text-foreground mb-1">$1</h4>');
    
    // Parse ## headers
    formattedText = formattedText.replace(/^##\s*(.*?)$/gm, '<h3 class="font-bold text-foreground mb-2">$1</h3>');
    
    // Parse numbered lists
    formattedText = formattedText.replace(/^(\d+)\.\s*(.*)$/gm, '<div class="flex items-start space-x-2"><span class="font-medium text-primary">$1.</span><span>$2</span></div>');
    
    // Remove leading dashes or bullets
    formattedText = formattedText.replace(/^[-*•]\s*/, '');
    
    return (
      <span 
        className="text-sm text-muted-foreground"
        dangerouslySetInnerHTML={{ __html: formattedText }}
      />
    );
  };

  // Extract execution logs
  const extractExecutionLogs = () => {
    if (!analysisResult) return [];

    const logs = [];
    const lines = analysisResult.split('\n');

    // Look for execution-related processes
    const logKeywords = [
      'calculating', 'determining', 'evaluating', 'optimizing', 'finalizing',
      'analyzing', 'processing', 'computing', 'generating'
    ];

    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      if (logKeywords.some(keyword => lowerLine.includes(keyword)) && 
          line.trim().length > 15) {
        logs.push(line.trim());
      }
    });

    return logs.slice(0, 3); // Return top 3 logs
  };

  useEffect(() => {
    if (analysisResult) {
      setIsGenerating(false);
    } else {
      setIsGenerating(true);
      const logs = [
        "Calculating optimal entry points...",
        "Determining position sizing...",
        "Setting stop-loss levels...",
        "Evaluating order types...",
        "Finalizing execution plan..."
      ];

      logs.forEach((log, index) => {
        setTimeout(() => {
          setThinkingLogs(prev => [...prev, log]);
          if (index === logs.length - 1) {
            setTimeout(() => setIsGenerating(false), 500);
          }
        }, index * 700);
      });
    }
  }, [analysisResult]);

  const executionAnalysis = extractExecutionAnalysis();
  const suggestions = extractSuggestions();
  const executionLogs = extractExecutionLogs();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="p-2">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Execution Plan</h1>
        <Badge className={`status-${isGenerating ? 'running' : 'done'}`}>
          {isGenerating ? 'Generating' : 'Ready'}
        </Badge>
      </div>

      {/* Execution Analysis Results */}
      {executionAnalysis && (
        <Card className="glass-card border-glass-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <FileText className="mr-2 h-4 w-4" />
              Execution Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48 w-full">
              <div className="space-y-3 text-sm">
                {executionAnalysis.split('\n').map((line, index) => {
                  // Skip triple dashes (horizontal rules)
                  if (line.trim() === '---' || line.trim() === '***') {
                    return <hr key={index} className="border-t border-glass-border my-3" />;
                  }
                  
                  // Parse headers
                  if (line.startsWith('#### ')) {
                    return (
                      <h4 key={index} className="font-semibold text-foreground mt-3 mb-1 text-sm">
                        {line.replace(/^####\s*/, '')}
                      </h4>
                    );
                  }
                  if (line.startsWith('### ')) {
                    return (
                      <h3 key={index} className="font-semibold text-foreground mt-4 mb-2 text-base">
                        {line.replace(/^###\s*/, '')}
                      </h3>
                    );
                  }
                  if (line.startsWith('## ') || line.startsWith('# ')) {
                    return (
                      <h3 key={index} className="font-bold text-foreground mt-4 mb-2">
                        {line.replace(/^#+\s*/, '')}
                      </h3>
                    );
                  }
                  
                  // Parse list items
                  if (line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• ')) {
                    return (
                      <div key={index} className="flex items-start space-x-2 ml-4">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                        <p className="text-muted-foreground">
                          {renderFormattedLine(line.replace(/^[-*•]\s*/, ''))}
                        </p>
                      </div>
                    );
                  }
                  
                  // Parse numbered lists
                  if (/^\d+\.\s/.test(line)) {
                    return (
                      <div key={index} className="flex items-start space-x-2 ml-4">
                        <div className="w-4 h-4 bg-primary rounded-full mt-1 flex-shrink-0 flex items-center justify-center">
                          <span className="text-xs text-primary-foreground font-medium">
                            {line.match(/^\d+/)?.[0]}
                          </span>
                        </div>
                        <p className="text-muted-foreground">
                          {renderFormattedLine(line.replace(/^\d+\.\s*/, ''))}
                        </p>
                      </div>
                    );
                  }
                  
                  // Empty lines
                  if (line.trim() === '') {
                    return <div key={index} className="h-2"></div>;
                  }
                  
                  // Regular text with inline formatting
                  return (
                    <p key={index} className="text-muted-foreground">
                      {renderFormattedLine(line)}
                    </p>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Execution Suggestions */}
      {suggestions.length > 0 && (
        <Card className="glass-card border-glass-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <Target className="mr-2 h-4 w-4" />
              Execution Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {suggestions.map((suggestion, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-primary/5 rounded-lg">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                  {formatSuggestionText(suggestion)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Execution Logs - Only show during analysis */}
      {isGenerating && (
        <Card className="glass-card border-glass-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <Zap className="mr-2 h-4 w-4" />
              Execution Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {executionLogs.map((log, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm animate-slide-up">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-muted-foreground">{log}</span>
                </div>
              ))}
              {isGenerating && thinkingLogs.map((log, index) => (
                <div key={`thinking-${index}`} className="flex items-center space-x-2 text-sm animate-slide-up">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-muted-foreground">{log}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Button */}
      <Button 
        className="w-full btn-primary-glass h-14 text-lg font-semibold rounded-2xl"
        disabled={!executionAnalysis}
      >
        <CheckCircle className="mr-2 h-5 w-5" />
        View Execution Plan
      </Button>
    </div>
  );
}