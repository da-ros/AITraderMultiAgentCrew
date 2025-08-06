import { BarChart3, Brain, Target, Shield, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export type AgentType = 'dashboard' | 'data-analyst' | 'strategy' | 'execution' | 'risk';

interface BottomNavigationProps {
  currentAgent: AgentType;
  onAgentChange: (agent: AgentType) => void;
}

const agents = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: Home },
  { id: 'data-analyst' as const, label: 'Data Analyst', icon: BarChart3 },
  { id: 'strategy' as const, label: 'Strategy Dev', icon: Brain },
  { id: 'execution' as const, label: 'Execution', icon: Target },
  { id: 'risk' as const, label: 'Risk', icon: Shield },
];

export function BottomNavigation({ currentAgent, onAgentChange }: BottomNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 glass-card border-t border-glass-border bg-glass backdrop-blur-xl z-50">
      <div className="flex items-center py-2 px-2">
        {agents.map((agent) => {
          const Icon = agent.icon;
          const isActive = currentAgent === agent.id;
          
          return (
            <button
              key={agent.id}
              onClick={() => onAgentChange(agent.id)}
              className={cn(
                "flex flex-col items-center justify-center space-y-1 p-2 rounded-xl transition-all duration-300 flex-1 min-w-0",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-lg transform scale-105" 
                  : "text-muted-foreground hover:text-foreground hover:bg-primary/10"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "drop-shadow-sm")} />
              <span className="text-xs font-medium truncate">{agent.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}