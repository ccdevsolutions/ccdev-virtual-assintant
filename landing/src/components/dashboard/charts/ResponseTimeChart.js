import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const ResponseTimeChart = () => {
  // Generate sample response time distribution data
  const generateResponseTimeData = () => {
    const timeRanges = ['<0.5s', '0.5-1s', '1-2s', '2-3s', '3-5s', '>5s'];
    
    // Generate realistic distribution (most responses should be fast)
    const distribution = [
      Math.floor(Math.random() * 200) + 150, // <0.5s - highest
      Math.floor(Math.random() * 150) + 100, // 0.5-1s - high
      Math.floor(Math.random() * 100) + 50,  // 1-2s - medium
      Math.floor(Math.random() * 50) + 20,   // 2-3s - low
      Math.floor(Math.random() * 30) + 10,   // 3-5s - very low
      Math.floor(Math.random() * 15) + 5     // >5s - minimal
    ];

    return { timeRanges, distribution };
  };

  const { timeRanges, distribution } = generateResponseTimeData();

  // Calculate percentages
  const total = distribution.reduce((sum, count) => sum + count, 0);
  const percentages = distribution.map(count => ((count / total) * 100).toFixed(1));

  const data = {
    labels: timeRanges,
    datasets: [
      {
        label: 'Number of Responses',
        data: distribution,
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',   // <0.5s - green
          'rgba(59, 130, 246, 0.8)',  // 0.5-1s - blue
          'rgba(245, 158, 11, 0.8)',  // 1-2s - amber
          'rgba(249, 115, 22, 0.8)',  // 2-3s - orange
          'rgba(239, 68, 68, 0.8)',   // 3-5s - red
          'rgba(127, 29, 29, 0.8)'    // >5s - dark red
        ],
        borderColor: [
          '#22c55e',
          '#3b82f6',
          '#f59e0b',
          '#f97316',
          '#ef4444',
          '#7f1d1d'
        ],
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#667eea',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          title: (context) => {
            return `Response Time: ${context[0].label}`;
          },
          label: (context) => {
            const index = context.dataIndex;
            return [
              `Count: ${context.parsed.y} responses`,
              `Percentage: ${percentages[index]}%`
            ];
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        border: {
          display: false
        },
        ticks: {
          font: {
            size: 11
          },
          color: '#6b7280'
        },
        title: {
          display: true,
          text: 'Response Time Range',
          color: '#374151',
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(107, 114, 128, 0.1)',
          drawBorder: false
        },
        border: {
          display: false
        },
        ticks: {
          font: {
            size: 11
          },
          color: '#6b7280',
          callback: (value) => {
            return Math.floor(value);
          }
        },
        title: {
          display: true,
          text: 'Number of Responses',
          color: '#374151',
          font: {
            size: 12,
            weight: '500'
          }
        }
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart'
    }
  };

  return <Bar data={data} options={options} />;
};

export default ResponseTimeChart; 