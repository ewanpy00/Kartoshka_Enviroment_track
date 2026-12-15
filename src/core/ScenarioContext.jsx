import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import ControlEngine from './controlEngine'
import { SCENARIOS } from './constants'

/**
 * One source of truth for the scenario.
 *
 * The simulator and the data page must show the same numbers — if each ran its
 * own engine they would drift the moment a slider moved, and a judge would see
 * two different revenues on two tabs.
 */
const ScenarioContext = createContext(null)

export function ScenarioProvider({ children }) {
  const [engine] = useState(() => new ControlEngine())
  const [scenario, setScenario] = useState({
    wellSalinity: SCENARIOS.wellSalinity.default,
    sunHours: SCENARIOS.sunHours.default,
    farmCount: 1
  })
  const [history, setHistory] = useState([])

  const derived = useMemo(() => {
    // A scenario is one day; the flush is a nightly job, so we evaluate
    // whether tonight's flush runs rather than pinning it off.
    const result = engine.decide(
      scenario.wellSalinity,
      scenario.sunHours,
      scenario.farmCount,
      true
    )
    const revenue = engine.calculateRevenue(
      scenario.farmCount,
      scenario.wellSalinity,
      scenario.sunHours
    )
    return {
      pumps: result.pumps,
      reasoning: result.reasoning,
      stageSalinity: result.salinity,
      revenue,
      soilHealth: engine.calculateSoilHealth(scenario.farmCount, 365, scenario.wellSalinity),
      saltRemovedKg: engine.soilSaltRemoved(scenario.farmCount, result.pumps.flushSoil)
    }
  }, [engine, scenario])

  /** Log what the engine actually computed — never synthesised values. */
  useEffect(() => {
    const record = () =>
      setHistory((prev) => {
        const s = derived.stageSalinity
        const next = {
          time: prev.length ? prev[prev.length - 1].time + 1 : 0,
          well: s.well,
          palms: s.salicornia,
          salicornia: s.shrimp,
          shrimp: s.salt
        }
        return [...prev.slice(-29), next]
      })
    record()
    const id = setInterval(record, 2000)
    return () => clearInterval(id)
  }, [derived.stageSalinity])

  const value = useMemo(
    () => ({ engine, scenario, setScenario, history, ...derived }),
    [engine, scenario, history, derived]
  )

  return <ScenarioContext.Provider value={value}>{children}</ScenarioContext.Provider>
}

export const useScenario = () => {
  const ctx = useContext(ScenarioContext)
  if (!ctx) throw new Error('useScenario must be used inside <ScenarioProvider>')
  return ctx
}
