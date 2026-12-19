import { memo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  FarmSite,
  ProceduralEnvironment,
  SunRig,
} from '../visualization/FarmSimulator'
import { ZONES, TOUR_STOPS } from '../visualization/farmLayout'
import { STAGE_STORY } from '../visualization/stageStory'
import ControlEngine from '../core/controlEngine'
import clock from './clock.json'

const engine = new ControlEngine()
export const pilot = engine.decide(5000, 10, 1, true)
const revenue = engine.calculateRevenue(1, 5000, 10)
const steps = clock.starts[2].map((t) => t - clock.starts[2][0])
function Camera({ filmTime, index }) {
  useFrame(({ camera }) => {
    const t = filmTime.current - steps[index]
    const k = Math.min(1, t / (index ? 1.35 : 3))
    const ease = k * k * (3 - 2 * k)
    const from = TOUR_STOPS[index],
      to = TOUR_STOPS[index + 1]
    const blend = (key) => from[key].map((v, i) => v + (to[key][i] - v) * ease)
    const [x, y, z] = blend('camera')
    camera.position.set(
      x,
      y + 6 * Math.sin(k * Math.PI),
      z - Math.sin(t * 0.42),
    )
    camera.lookAt(...blend('target'))
  })
  return null
}
const View = memo(function View({ filmTime, index }) {
  return (
    <Canvas shadows dpr={[1, 1.5]} camera={{ fov: 40, near: 0.5, far: 600 }}>
      <ProceduralEnvironment />
      <SunRig sunHours={10} />
      <Camera filmTime={filmTime} index={index} />
      <FarmSite
        filmTime={filmTime}
        focusZone={index}
        pumpStatus={pilot.pumps}
        flowSpeed={0.33}
        response={revenue.response}
      />
    </Canvas>
  )
})
export default function Simulation({ t, cue, seek }) {
  const filmTime = useRef(t)
  filmTime.current = t
  const zone = ZONES[cue]
  const story = STAGE_STORY[zone.id]
  const percent = Math.round(revenue.response[story.responseKey] * 100)
  return (
    <div className="lf-sim">
      <div className="lf-view">
        <View filmTime={filmTime} index={cue} />
        <small>Halocycle · Simulation</small>
      </div>
      <div className="lf-steps">
        {ZONES.map((z, i) => (
          <button
            key={z.id}
            aria-pressed={cue === i}
            onClick={() => seek(clock.starts[2][i] + (i ? 1.4 : 3))}
          >
            0{i + 1}　{z.label}
          </button>
        ))}
      </div>
      <div className="lf-stats">
        <span>{zone.note}</span>
        {story.revenueKey && (
          <>
            <b>
              {Math.round(revenue[story.revenueKey])} <span>AED/day</span>
            </b>
            <b>
              {revenue[story.kgKey].toFixed(1)} <span>kg/day</span>
            </b>
          </>
        )}
        {!story.terminal && (
          <b>
            {Math.round(pilot.salinity[zone.id]).toLocaleString('en-US')}{' '}
            <span>ppm</span>
          </b>
        )}
        {story.responseKey ? (
          <div>
            {percent}% of best <progress value={percent} max="100" />
          </div>
        ) : (
          <span>
            {story.terminal
              ? 'No brine discharge'
              : 'Solar-powered desalination'}
          </span>
        )}
      </div>
    </div>
  )
}
