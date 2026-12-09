import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

export default function SalinityGraph({ history = [] }) {
  const labels = history.map((_, i) => i)

  const data = {
    labels,
    datasets: [
      {
        label: 'Well Water',
        data: history.map(h => h.well),
        borderColor: 'rgb(42, 120, 214)',
        backgroundColor: 'rgba(42, 120, 214, 0.1)',
        tension: 0.4,
        fill: false,
        borderWidth: 2,
        pointRadius: 0
      },
      {
        label: 'Palm Runoff',
        data: history.map(h => h.palms),
        borderColor: 'rgb(76, 175, 80)',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.4,
        fill: false,
        borderWidth: 2,
        pointRadius: 0
      },
      {
        label: 'Salicornia Brine',
        data: history.map(h => h.salicornia),
        borderColor: 'rgb(255, 152, 0)',
        backgroundColor: 'rgba(255, 152, 0, 0.1)',
        tension: 0.4,
        fill: false,
        borderWidth: 2,
        pointRadius: 0
      },
      {
        label: 'Shrimp Brine',
        data: history.map(h => h.shrimp),
        borderColor: 'rgb(233, 30, 99)',
        backgroundColor: 'rgba(233, 30, 99, 0.1)',
        tension: 0.4,
        fill: false,
        borderWidth: 2,
        pointRadius: 0
      }
    ]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 15,
          font: { size: 12, weight: '500' }
        }
      },
      title: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 2500,
        ticks: {
          callback: function(value) {
            return value + ' ppm'
          }
        },
        title: {
          display: true,
          text: 'Salinity (ppm)'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Time (steps)'
        }
      }
    }
  }

  return (
    <div className="salinity-graph card">
      <h3>Salinity Levels Over Time</h3>
      <Line data={data} options={options} />
    </div>
  )
}
