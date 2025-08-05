import moment from 'moment';

export interface RotationAssignment {
  role: string;
  employee: string;
}

export interface RotationPeriod {
  weekNumber: number;
  year: number;
  startDate: moment.Moment;
  endDate: moment.Moment;
  assignments: RotationAssignment[];
  isRemotePeriod: boolean;
}

export class RotationService {
  // Remote period definition - matches original app exactly
  private static readonly REMOTE_START = moment("2025-01-27", "YYYY-MM-DD");
  private static readonly REMOTE_END = moment("2025-04-14", "YYYY-MM-DD");

  // Team members
  private static readonly TEAM_MEMBERS = ["Willis", "Jordan", "Randy", "Peyton"];

  // Standard 4-week rotation pattern
  private static readonly STANDARD_ROTATIONS = [
    ["Willis", "Jordan", "Randy", "Peyton"],
    ["Peyton", "Willis", "Jordan", "Randy"],
    ["Randy", "Peyton", "Willis", "Jordan"],
    ["Jordan", "Randy", "Peyton", "Willis"],
  ];

  // Remote period 3-week rotation pattern (Willis is always remote)
  private static readonly REMOTE_ROTATIONS = [
    ["Peyton", "Jordan", "Randy"],
    ["Randy", "Peyton", "Jordan"],
    ["Jordan", "Randy", "Peyton"],
  ];

  static isRemotePeriod(date: moment.Moment): boolean {
    return date.isSameOrAfter(this.REMOTE_START, "day") && 
           date.isBefore(this.REMOTE_END, "day");
  }

  static getRotationForWeek(weekNumber: number, year: number): RotationPeriod {
    const date = moment().year(year).isoWeek(weekNumber);
    const startDate = date.clone().startOf('isoWeek');
    const endDate = date.clone().endOf('isoWeek');
    const isRemote = this.isRemotePeriod(date);

    let assignments: RotationAssignment[];

    if (isRemote) {
      // Calculate weeks since remote period started
      const weeksSinceStart = startDate.diff(this.REMOTE_START.clone().startOf("isoWeek"), "weeks");
      const rotationIndex = weeksSinceStart % 3;
      const rotation = this.REMOTE_ROTATIONS[rotationIndex];

      assignments = [
        { role: "Threat Hunter", employee: rotation[0] },
        { role: "Threat Hunter PT2", employee: rotation[1] },
        { role: "Tech Desk", employee: rotation[2] },
        { role: "Remote", employee: "Willis" },
      ];
    } else {
      // Standard 4-week rotation
      const rotationIndex = (weekNumber - 1) % 4;
      const rotation = this.STANDARD_ROTATIONS[rotationIndex];

      assignments = [
        { role: "Threat Hunter", employee: rotation[0] },
        { role: "Threat Hunter PT2", employee: rotation[1] },
        { role: "Tech Desk", employee: rotation[2] },
        { role: "Threat Intel (WFH Week)", employee: rotation[3] },
      ];
    }

    return {
      weekNumber,
      year,
      startDate,
      endDate,
      assignments,
      isRemotePeriod: isRemote,
    };
  }

  static getCurrentRotation(): RotationPeriod {
    const now = moment();
    return this.getRotationForWeek(now.isoWeek(), now.year());
  }

  static getRotationForDate(date: moment.Moment): RotationPeriod {
    return this.getRotationForWeek(date.isoWeek(), date.year());
  }

  static getNextRotationUpdate(): moment.Moment {
    return moment().add(1, 'weeks').startOf('isoWeek');
  }

  static getRoleIcon(role: string): string {
    const iconMap: Record<string, string> = {
      "Threat Hunter": "search",
      "Threat Hunter PT2": "user-secret", 
      "Tech Desk": "tools",
      "Threat Intel (WFH Week)": "brain",
      "Remote": "globe"
    };
    return iconMap[role] || "user";
  }

  static getRoleColor(role: string): string {
    const colorMap: Record<string, string> = {
      "Threat Hunter": "from-blue-500 to-blue-700",
      "Threat Hunter PT2": "from-purple-500 to-purple-700",
      "Tech Desk": "from-green-500 to-green-700",
      "Threat Intel (WFH Week)": "from-orange-500 to-orange-700",
      "Remote": "from-indigo-500 to-indigo-700"
    };
    return colorMap[role] || "from-gray-500 to-gray-700";
  }
}
