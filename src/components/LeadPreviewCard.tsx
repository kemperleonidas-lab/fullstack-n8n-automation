interface LeadPreviewCardProps {
  email: string;
  confidenceScore: number;
  flags: string[];
  delay?: number;
  className?: string;
}

export function LeadPreviewCard({ 
  email, 
  confidenceScore, 
  flags, 
  delay = 0,
  className = ""
}: LeadPreviewCardProps) {
  // Determine color scheme based on confidence score
  const getColorScheme = () => {
    if (confidenceScore >= 80) {
      return {
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        ring: "ring-emerald-500/20"
      };
    } else if (confidenceScore >= 40) {
      return {
        badge: "bg-amber-50 text-amber-700 border-amber-200",
        ring: "ring-amber-500/20"
      };
    } else {
      return {
        badge: "bg-rose-50 text-rose-700 border-rose-200",
        ring: "ring-rose-500/20"
      };
    }
  };

  const colors = getColorScheme();

  return (
    <div className={className}>
      <div className={`bg-white rounded-lg p-6 shadow-2xl hover:shadow-3xl transition-all duration-300 border border-gray-200 ${colors.ring} ring-2`}>
        <div className="space-y-4">
          {/* Email */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {email}
              </p>
            </div>
          </div>
          
          {/* Confidence Badge */}
          <div className="flex items-center gap-3">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold border ${colors.badge}`}>
              <span>{confidenceScore}%</span>
              <span className="text-xs font-normal">confidence</span>
            </div>
          </div>
          
          {/* Flags */}
          {flags.length > 0 && (
            <div className="flex flex-col gap-2 pt-2">
              {flags.map((flag, index) => (
                <div 
                  key={index} 
                  className="text-xs text-gray-700 font-medium flex items-start gap-1.5"
                >
                  <span className="shrink-0">{flag}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
