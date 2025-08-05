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
  "Threat Intel (WFH Week)": Brain,
  "Remote": Globe,
};

const roleColors = {
  "Threat Hunter": "from-blue-500 to-blue-700",
  "Threat Hunter PT2": "from-purple-500 to-purple-700", 
  "Tech Desk": "from-green-500 to-green-700",
  "Threat Intel (WFH Week)": "from-orange-500 to-orange-700",
  "Remote": "from-indigo-500 to-indigo-700",
};

export default function RoleCard({ assignment, delay = 0, onClick }: RoleCardProps) {
  const Icon = roleIcons[assignment.role as keyof typeof roleIcons] || UserCheck;
  const colorClass = roleColors[assignment.role as keyof typeof roleColors] || "from-gray-500 to-gray-700";
  const isRemote = assignment.role.includes("Remote") || assignment.role.includes("WFH");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: delay / 1000, ease: "easeOut" }}
      whileHover={{ y: -8 }}
      onClick={onClick}
    >
      <Card className="glass-card hover-lift role-card-glow premium-shadow cursor-pointer h-full">
        <CardContent className="p-6 text-center flex flex-col justify-center h-full min-h-[200px]">
          {/* Role Icon */}
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
            className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-br ${colorClass} rounded-2xl flex items-center justify-center weather-icon-glow`}
          >
            <Icon className="w-8 h-8 text-white" />
          </motion.div>

          {/* Role Name */}
          <motion.h3 
            className="text-xl font-bold text-white mb-2 leading-tight"
            whileHover={{ scale: 1.05 }}
          >
            {assignment.role}
          </motion.h3>

          {/* Employee Name */}
          <motion.p 
            className="text-[hsl(267,84%,81%)] text-lg font-semibold mb-4"
            whileHover={{ scale: 1.05 }}
          >
            {assignment.employee}
          </motion.p>

          {/* Status Badge */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: (delay / 1000) + 0.3 }}
            className="px-3 py-1 bg-[hsla(0,0%,100%,0.1)] rounded-full"
          >
            <p className="text-xs text-slate-300">
              {isRemote ? "Work From Home" : "Current Assignment"}
            </p>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
