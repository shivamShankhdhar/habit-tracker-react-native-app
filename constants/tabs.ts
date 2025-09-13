type IconName = "calendar-today" | "chart-line" | "plus-circle";

interface ITab {
  name: string;
  title: string;
  icon: IconName;
  tabBarLabel: string;
}

export const TABS: ITab[] = [
  {
    name: "index",
    title: "Today's Habits",
    icon: "calendar-today",
    tabBarLabel: "Today",
  },
  {
    name: "streaks",
    title: "Streaks",
    icon: "chart-line",
    tabBarLabel: "Streaks",
  },
  {
    name: "add-habit",
    title: "Add Habit",
    icon: "plus-circle",
    tabBarLabel: "Add Habit",
  },
];
