import { motion } from 'framer-motion';
import { Search, UserCheck, Wrench, Brain, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { RotationAssignment } from '../../lib/rotation';

interface RoleCardProps {
  assignment: RotationAssignment;
  delay?: number;
  onClick?: () => void;
}

const roleIcons = {
  "Threat Hunter": Search,
  "Threat Hunter PT2": UserCheck,
  "Tech Desk": Wrench,
  "Threat Intel": Brain,
  "Remote": Globe,
};

const roleColors = {
  "Threat Hunter": {
    gradient: "from-cyan-500 via-cyan-600 to-blue-500",
    glow: "shadow-cyan-500/50",
    accent: "text-cyan-300",
    border: "border-cyan-500/50"
  },
  "Threat Hunter PT2": {
    gradient: "from-blue-500 via-blue-600 to-cyan-500",
    glow: "shadow-blue-500/50",
    accent: "text-blue-300",
    border: "border-blue-500/50"
  },
  "Tech Desk": {
    gradient: "from-teal-500 via-teal-600 to-cyan-500",
    glow: "shadow-teal-500/50",
    accent: "text-teal-300",
    border: "border-teal-500/50"
  },
  "Threat Intel": {
    gradient: "from-indigo-500 via-indigo-600 to-blue-500",
    glow: "shadow-indigo-500/50",
    accent: "text-indigo-300",
    border: "border-indigo-500/50"
  },
  "Remote": {
    gradient: "from-slate-500 via-slate-600 to-cyan-500",
    glow: "shadow-slate-500/50",
    accent: "text-slate-300",
    border: "border-slate-500/50"
  },
};

export default function RoleCard({ assignment, delay = 0, onClick }: RoleCardProps) {
  const Icon = roleIcons[assignment.role as keyof typeof roleIcons] || UserCheck;
  const roleStyle = roleColors[assignment.role as keyof typeof roleColors] || {
    gradient: "from-slate-500 to-slate-700",
    glow: "shadow-slate-500/50",
    accent: "text-slate-300",
    border: "border-slate-500/50"
  };
  
  const isRemote = assignment.role.includes("Remote") || assignment.role.includes("WFH");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.8, 
        delay: delay / 1000, 
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
      whileHover={{ 
        y: -8, 
        scale: 1.02,
        transition: { duration: 0.3, ease: "easeOut" }
      }}
      onClick={onClick}
    >
      <Card className={`glass-card hover-lift cursor-pointer h-full overflow-hidden border-2 ${roleStyle.border} bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-xl shadow-2xl ${roleStyle.glow} hover:shadow-2xl transition-all duration-500 hover:scale-105`}>
        <CardContent className="p-5 text-center flex flex-col justify-between h-full min-h-[180px] relative">

          {/* Role Icon with Enhanced Animation */}
          <motion.div
            whileHover={{ 
              scale: 1.15, 
              rotate: [0, -5, 5, 0],
              transition: { duration: 0.6, ease: "easeInOut" }
            }}
            className={`w-18 h-18 mx-auto mb-4 bg-gradient-to-br ${roleStyle.gradient} rounded-3xl flex items-center justify-center shadow-xl relative overflow-hidden border-2 ${roleStyle.border}`}
          >
            <Icon className="w-10 h-10 text-white relative z-10" />
          </motion.div>

          {/* Role Name */}
          <motion.h3 
            className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-300 mb-2 leading-tight"
            whileHover={{ scale: 1.05 }}
          >
            {assignment.role}
          </motion.h3>

          {/* Employee Name */}
          <motion.p 
            className={`text-base font-semibold mb-3 ${roleStyle.accent}`}
            whileHover={{ scale: 1.05 }}
          >
            {assignment.employee}
          </motion.p>

          {/* Status Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: (delay / 1000) + 0.3 }}
            className={`px-4 py-2 bg-gradient-to-r ${roleStyle.gradient} rounded-xl border-2 ${roleStyle.border} shadow-lg`}
          >
            <p className="text-sm text-white font-semibold">
              {isRemote ? "🏠 Remote Work" : "🏢 On Site"}
            </p>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}