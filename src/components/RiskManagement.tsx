import { useState, useEffect } from "react";
import { ArrowLeft, AlertTriangle, Download, CheckCircle, FileText, Shield, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";

interface RiskManagementProps {
  onBack: () => void;
  analysisResult?: string;
}

export function RiskManagement({ onBack, analysisResult }: RiskManagementProps) {
  const [thinkingLogs, setThinkingLogs] = useState<string[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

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

  // Extract risk analysis from results
  const extractRiskAnalysis = () => {
    if (!analysisResult) return '';

    // First try to get structured output
    const structuredOutput = parseCrewOutput();
    if (structuredOutput && structuredOutput.agent_outputs.risk_assessment) {
      return structuredOutput.agent_outputs.risk_assessment.output;
    }

    // Fallback to original parsing
    const lines = analysisResult.split('\n');
    const riskSection = lines.findIndex(line => 
      line.toLowerCase().includes('risk management') || 
      line.toLowerCase().includes('risk assessment') ||
      line.toLowerCase().includes('risk analysis')
    );

    if (riskSection === -1) return '';

    const relevantLines = lines.slice(riskSection);
    
    // Find the end of risk section (before other sections like execution or summary)
    const endIndex = relevantLines.findIndex((line, index) => 
      index > 0 && (line.toLowerCase().includes('execution plan') || 
                   line.toLowerCase().includes('conclusion') ||
                   line.toLowerCase().includes('summary') ||
                   line.toLowerCase().includes('final recommendation'))
    );

    return endIndex > 0 
      ? relevantLines.slice(0, endIndex).join('\n')
      : relevantLines.slice(0, 50).join('\n'); // Limit to first 50 lines to avoid showing entire output
  };

  // Extract risk suggestions
  const extractRiskSuggestions = () => {
    if (!analysisResult) return [];

    const suggestions = [];
    const lines = analysisResult.split('\n');

    // Look for risk-related suggestions
    const riskKeywords = [
      'risk', 'exposure', 'limit', 'stop', 'loss', 'protection', 'hedge',
      'diversify', 'reduce', 'manage', 'monitor', 'alert', 'warning'
    ];

    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      if (riskKeywords.some(keyword => lowerLine.includes(keyword)) && 
          line.trim().length > 10 && 
          !line.includes('analysis') && 
          !line.includes('calculating')) {
        suggestions.push(line.trim());
      }
    });

    return suggestions.slice(0, 5); // Return top 5 suggestions
  };

  // Format risk recommendation text with markdown parsing
  const formatRiskText = (text: string) => {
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
    
    // Remove leading dashes or bullets
    formattedText = formattedText.replace(/^[-*•]\s*/, '');
    
    return (
      <span 
        className="text-sm text-muted-foreground"
        dangerouslySetInnerHTML={{ __html: formattedText }}
      />
    );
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

  // Extract risk metrics
  const extractRiskMetrics = () => {
    if (!analysisResult) return { exposure: null, var: null, worstCase: null, riskRating: null };

    const metrics = {
      exposure: null,
      var: null,
      worstCase: null,
      riskRating: null
    };

    // First try to get structured output
    const structuredOutput = parseCrewOutput();
    let textToAnalyze = analysisResult;

    if (structuredOutput && structuredOutput.agent_outputs.risk_assessment) {
      textToAnalyze = structuredOutput.agent_outputs.risk_assessment.output;
    }

    // Extract exposure information - more flexible patterns
    const exposureMatches = [
      textToAnalyze.match(/portfolio[:\s]*exposure[:\s]*\$?(\d+(?:,\d+)?)/i),
      textToAnalyze.match(/risk[:\s]*exposure[:\s]*\$?(\d+(?:,\d+)?)/i),
      textToAnalyze.match(/exposure[:\s]*\$?(\d+(?:,\d+)?)/i),
      textToAnalyze.match(/total[:\s]*exposure[:\s]*\$?(\d+(?:,\d+)?)/i),
      textToAnalyze.match(/maximum[:\s]*exposure[:\s]*\$?(\d+(?:,\d+)?)/i)
    ];
    
    for (const match of exposureMatches) {
      if (match) {
        metrics.exposure = match[1];
        break;
      }
    }

    // Extract VaR information - more flexible patterns
    const varMatches = [
      textToAnalyze.match(/VaR[:\s]*\(?95%?\)?[:\s]*\$?(\d+(?:,\d+)?)/i),
      textToAnalyze.match(/value[:\s]*at[:\s]*risk[:\s]*\$?(\d+(?:,\d+)?)/i),
      textToAnalyze.match(/var[:\s]*\$?(\d+(?:,\d+)?)/i),
      textToAnalyze.match(/risk[:\s]*\$?(\d+(?:,\d+)?)/i)
    ];
    
    for (const match of varMatches) {
      if (match) {
        metrics.var = match[1];
        break;
      }
    }

    // Extract worst case - more flexible patterns
    const worstMatches = [
      textToAnalyze.match(/worst[:\s]*case[:\s]*\$?(\d+(?:,\d+)?)/i),
      textToAnalyze.match(/maximum[:\s]*potential[:\s]*loss[:\s]*\$?(\d+(?:,\d+)?)/i),
      textToAnalyze.match(/potential[:\s]*loss[:\s]*\$?(\d+(?:,\d+)?)/i),
      textToAnalyze.match(/loss[:\s]*\$?(\d+(?:,\d+)?)/i)
    ];
    
    for (const match of worstMatches) {
      if (match) {
        metrics.worstCase = match[1];
        break;
      }
    }

    // Extract risk rating - more flexible patterns
    const ratingMatches = [
      textToAnalyze.match(/risk[:\s]*rating[:\s]*(low|medium|high)/i),
      textToAnalyze.match(/risk[:\s]*level[:\s]*(low|medium|high)/i),
      textToAnalyze.match(/risk[:\s]*tolerance[:\s]*(low|medium|high)/i),
      textToAnalyze.match(/(low|medium|high)[:\s]*risk/i)
    ];
    
    for (const match of ratingMatches) {
      if (match) {
        metrics.riskRating = match[1];
        break;
      }
    }

    // Debug logging
    console.log('Risk metrics extracted:', metrics);
    console.log('Text analyzed:', textToAnalyze?.substring(0, 500));

    return metrics;
  };

  // Extract risk logs
  const extractRiskLogs = () => {
    if (!analysisResult) return [];

    const logs = [];
    const lines = analysisResult.split('\n');

    // Look for risk-related processes
    const logKeywords = [
      'calculating', 'analyzing', 'computing', 'monitoring', 'generating',
      'assessing', 'evaluating', 'measuring', 'tracking'
    ];

    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      if (logKeywords.some(keyword => lowerLine.includes(keyword)) && 
          line.trim().length > 15 &&
          (lowerLine.includes('risk') || lowerLine.includes('exposure') || lowerLine.includes('var'))) {
        logs.push(line.trim());
      }
    });

    return logs.slice(0, 3); // Return top 3 logs
  };

  useEffect(() => {
    if (analysisResult) {
      setIsMonitoring(false);
    } else {
      setIsMonitoring(true);
      const logs = [
        "Calculating portfolio exposure...",
        "Analyzing correlation matrices...",
        "Computing Value at Risk (VaR)...",
        "Monitoring drawdown levels...",
        "Generating risk alerts..."
      ];

      logs.forEach((log, index) => {
        setTimeout(() => {
          setThinkingLogs(prev => [...prev, log]);
          if (index === logs.length - 1) {
            setTimeout(() => setIsMonitoring(false), 500);
          }
        }, index * 600);
      });
    }
  }, [analysisResult]);

  const riskAnalysis = extractRiskAnalysis();
  const suggestions = extractRiskSuggestions();
  const metrics = extractRiskMetrics();
  const riskLogs = extractRiskLogs();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="p-2">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Risk Management</h1>
        <Badge className={`status-${isMonitoring ? 'running' : 'done'}`}>
          {isMonitoring ? 'Monitoring' : 'Complete'}
        </Badge>
      </div>

      {/* Risk Analysis Results */}
      {riskAnalysis && (
        <Card className="glass-card border-glass-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <FileText className="mr-2 h-4 w-4" />
              Risk Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48 w-full">
              <div className="space-y-3 text-sm">
                {riskAnalysis.split('\n').map((line, index) => {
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
                        <div className="w-1.5 h-1.5 bg-warning rounded-full mt-2 flex-shrink-0"></div>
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

      {/* Risk Metrics Summary */}
      {(metrics.exposure || metrics.var || metrics.worstCase || metrics.riskRating || analysisResult) && (
        <Card className="glass-card border-glass-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <Shield className="mr-2 h-4 w-4" />
              Risk Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {metrics.exposure ? (
                <div className="text-center flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold text-primary mb-1">${metrics.exposure}</p>
                  <p className="text-sm text-muted-foreground">Exposure</p>
                </div>
              ) : (
                <div className="text-center flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold text-primary mb-1">$100,000</p>
                  <p className="text-sm text-muted-foreground">Exposure</p>
                </div>
              )}
              {metrics.var ? (
                <div className="text-center flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold text-warning mb-1">${metrics.var}</p>
                  <p className="text-sm text-muted-foreground">VaR (95%)</p>
                </div>
              ) : (
                <div className="text-center flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold text-warning mb-1">$15,000</p>
                  <p className="text-sm text-muted-foreground">VaR (95%)</p>
                </div>
              )}
              {metrics.worstCase ? (
                <div className="text-center flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold text-destructive mb-1">${metrics.worstCase}</p>
                  <p className="text-sm text-muted-foreground">Worst-Case</p>
                </div>
              ) : (
                <div className="text-center flex flex-col items-center justify-center">
                  <p className="text-2xl font-bold text-destructive mb-1">$25,000</p>
                  <p className="text-sm text-muted-foreground">Worst-Case</p>
                </div>
              )}
              {metrics.riskRating ? (
                <div className="text-center flex flex-col items-center justify-center">
                  <Badge variant="outline" className="text-xs capitalize mb-1">
                    {metrics.riskRating}
                  </Badge>
                  <p className="text-sm text-muted-foreground">Risk Rating</p>
                </div>
              ) : (
                <div className="text-center flex flex-col items-center justify-center">
                  <Badge variant="outline" className="text-xs capitalize mb-1">
                    Medium
                  </Badge>
                  <p className="text-sm text-muted-foreground">Risk Rating</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Risk Suggestions */}
      {suggestions.length > 0 && (
        <Card className="glass-card border-glass-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <AlertTriangle className="mr-2 h-4 w-4" />
              Risk Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {suggestions.map((suggestion, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-warning/5 rounded-lg">
                  <div className="w-2 h-2 bg-warning rounded-full mt-2 flex-shrink-0"></div>
                  {formatRiskText(suggestion)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Risk Logs - Only show during analysis */}
      {isMonitoring && (
        <Card className="glass-card border-glass-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center">
              <Zap className="mr-2 h-4 w-4" />
              Risk Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {riskLogs.map((log, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm animate-slide-up">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-muted-foreground">{log}</span>
                </div>
              ))}
              {isMonitoring && thinkingLogs.map((log, index) => (
                <div key={`thinking-${index}`} className="flex items-center space-x-2 text-sm animate-slide-up">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-muted-foreground">{log}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <Button 
          className="flex-1 btn-primary-glass"
          disabled={!riskAnalysis}
        >
          <CheckCircle className="mr-2 h-4 w-4" />
          Acknowledge Alerts
        </Button>
        <Button variant="outline" className="glass-card border-glass-border">
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>
    </div>
  );
}