import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Radar } from 'react-chartjs-2';
import type { ReadinessBreakdown, RoadmapItem, SkillItem } from '../types/careeros';
import { HYPOTHETICAL_FINANCIALS } from '../data/platformData';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

export function ReadinessBreakdownChart({ readiness }: { readiness: ReadinessBreakdown }) {
  const data = {
    labels: [
      `Skills (${readiness.skillsScore}/25)`,
      `Roadmap (${readiness.roadmapScore}/20)`,
      `Projects (${readiness.projectsScore}/25)`,
      `Identity (${readiness.identityScore}/15)`,
      `Interviews (${readiness.interviewScore}/15)`,
      `Remaining (${Math.max(0, 100 - readiness.totalScore)})`,
    ],
    datasets: [
      {
        data: [
          readiness.skillsScore,
          readiness.roadmapScore,
          readiness.projectsScore,
          readiness.identityScore,
          readiness.interviewScore,
          Math.max(0, 100 - readiness.totalScore),
        ],
        backgroundColor: ['#1E3A8A', '#4F46E5', '#7C3AED', '#2563EB', '#0EA5E9', '#E2E8F0'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="relative h-56 w-full flex items-center justify-center">
      <Doughnut
        data={data}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: {
              position: 'right',
              labels: {
                boxWidth: 10,
                boxHeight: 10,
                font: { family: "'DM Sans', sans-serif", size: 11 },
                color: '#334155',
              },
            },
          },
        }}
      />
      <div className="pointer-events-none absolute left-[28%] sm:left-[26%] md:left-[24%] lg:left-[27%] flex flex-col items-center justify-center text-center">
        <span className="font-mono-num text-2xl font-bold text-slate-900">{readiness.totalScore}</span>
        <span className="text-[11px] font-medium text-slate-500">of 100</span>
      </div>
    </div>
  );
}

export function SkillGapRadarChart({ skills }: { skills: SkillItem[] }) {
  const visible = skills.slice(0, 6);
  const data = {
    labels: visible.map((s) => (s.name.length > 18 ? `${s.name.slice(0, 17)}…` : s.name)),
    datasets: [
      {
        label: 'Current Level',
        data: visible.map((s) => s.current_level),
        backgroundColor: 'rgba(109, 40, 217, 0.16)',
        borderColor: '#6D28D9',
        pointBackgroundColor: '#6D28D9',
        borderWidth: 2,
      },
      {
        label: 'Target Role Requirement',
        data: visible.map((s) => s.target_level),
        backgroundColor: 'rgba(30, 58, 138, 0.08)',
        borderColor: '#1E3A8A',
        borderDash: [4, 4],
        pointBackgroundColor: '#1E3A8A',
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="h-64 w-full">
      <Radar
        data={data}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            r: {
              min: 0,
              max: 5,
              ticks: { stepSize: 1, display: false },
              grid: { color: '#E2E8F0' },
              pointLabels: {
                font: { family: "'DM Sans', sans-serif", size: 11 },
                color: '#334155',
              },
            },
          },
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                boxWidth: 10,
                font: { family: "'DM Sans', sans-serif", size: 11 },
                color: '#334155',
              },
            },
          },
        }}
      />
    </div>
  );
}

export function RoadmapProgressBarChart({ roadmap }: { roadmap: RoadmapItem[] }) {
  const weeks = Array.from(new Set(roadmap.map((r) => r.week_number))).sort((a, b) => a - b);
  const labels = weeks.map((w) => `Wk ${w}`);
  const completedCounts = weeks.map(
    (w) => roadmap.filter((r) => r.week_number === w && r.status === 'completed').length
  );
  const remainingCounts = weeks.map(
    (w) => roadmap.filter((r) => r.week_number === w && r.status !== 'completed').length
  );

  return (
    <div className="h-52 w-full">
      <Bar
        data={{
          labels,
          datasets: [
            {
              label: 'Completed',
              data: completedCounts,
              backgroundColor: '#1E3A8A',
              borderRadius: 4,
            },
            {
              label: 'Planned / Active',
              data: remainingCounts,
              backgroundColor: '#C7D2FE',
              borderRadius: 4,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { stacked: true, grid: { display: false } },
            y: { stacked: true, beginAtZero: true, ticks: { stepSize: 1 } },
          },
          plugins: {
            legend: {
              position: 'bottom',
              labels: { boxWidth: 10, font: { family: "'DM Sans', sans-serif", size: 11 } },
            },
          },
        }}
      />
    </div>
  );
}

export function BusinessModelChart() {
  return (
    <div className="h-64 w-full">
      <Bar
        data={{
          labels: HYPOTHETICAL_FINANCIALS.map((f) => f.year),
          datasets: [
            {
              label: 'Hypothetical Revenue (USD)',
              data: HYPOTHETICAL_FINANCIALS.map((f) => f.revenue),
              backgroundColor: '#1E3A8A',
              borderRadius: 6,
            },
            {
              label: 'Estimated Operating Costs (USD)',
              data: HYPOTHETICAL_FINANCIALS.map((f) => f.expenses),
              backgroundColor: '#A78BFA',
              borderRadius: 6,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { grid: { display: false } },
            y: {
              beginAtZero: true,
              ticks: {
                callback: (val) => `$${Number(val) / 1000}k`,
              },
            },
          },
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                boxWidth: 12,
                font: { family: "'DM Sans', sans-serif", size: 12 },
                color: '#334155',
              },
            },
          },
        }}
      />
    </div>
  );
}
