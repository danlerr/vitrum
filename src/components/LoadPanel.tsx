import { useState } from "react"
import Button from "./Button"
import Dropdown from "./Dropdown"
import Dropzone from "./Dropzone"
import SegmentedControl from "./SegmentedControl"

type Source = "benchmark" | "upload"
type ScenarioType = "even" | "random"

/** Benchmark maps for now (the ones in public/maps); they will come from the catalogue. */
const MAPS = [
    { value: "Berlin_1_256", label: "Berlin_1_256", size: "256 × 256" },
    { value: "maze-32-32-2", label: "maze-32-32-2", size: "32 × 32" },
]

/** Every benchmark map has 25 scenarios of each type. */
const SCENARIO_COUNT = 25
const SCENARIOS = Array.from({ length: SCENARIO_COUNT }, (_, index) => ({
    value: String(index + 1),
    label: String(index + 1),
}))

/**
 * The content of the side panel in the Load step: the choice of the instance
 * and, at the bottom, the button that starts the validation.
 */
export default function LoadPanel() {
    const [source, setSource] = useState<Source>("benchmark")
    const [scenarioType, setScenarioType] = useState<ScenarioType>("even")
    const [selectedMap, setSelectedMap] = useState(MAPS[0].value)
    const [selectedScenario, setSelectedScenario] = useState(SCENARIOS[0].value)

    const isBenchmark = source === "benchmark"

    return (
        <div className="flex h-full flex-col gap-3">
            <div className="flex items-center justify-between">
                <h2 className="text-xs font-medium tracking-wide uppercase">Instance</h2>
                <SegmentedControl
                    label="Instance source"
                    options={[
                        { value: "benchmark", label: "Benchmark" },
                        { value: "upload", label: "Upload" },
                    ]}
                    value={source}
                    onChange={setSource}
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">Map</span>
                {isBenchmark ? (
                    <Dropdown
                        label="Map"
                        options={MAPS}
                        value={selectedMap}
                        onChange={setSelectedMap}
                        detail={MAPS.find((map) => map.value === selectedMap)?.size}
                    />
                ) : (
                    <Dropzone
                        accept=".map"
                        label="Drop the map file here"
                        onFile={(file) => console.log(file.name)}
                    />
                )}
            </div>

            <div className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">Scenario</span>
                {isBenchmark ? (
                    <div className="flex gap-2">
                        <SegmentedControl
                            label="Scenario type"
                            options={[
                                { value: "even", label: "Even" },
                                { value: "random", label: "Random" },
                            ]}
                            value={scenarioType}
                            onChange={setScenarioType}
                            className="shrink-0"
                        />
                        <Dropdown
                            label="Scenario number"
                            options={SCENARIOS}
                            value={selectedScenario}
                            onChange={setSelectedScenario}
                            detail={`of ${SCENARIO_COUNT}`}
                        />
                    </div>
                ) : (
                    <Dropzone
                        accept=".scen"
                        label="Drop the scenario file here"
                        onFile={(file) => console.log(file.name)}
                    />
                )}
            </div>

            <div className="mt-3 flex flex-col gap-2">
                <h2 className="text-xs font-medium tracking-wide uppercase">
                    Solution{" "}
                    <span className="font-mono font-normal tracking-normal text-muted normal-case">.json</span>
                </h2>
                <Dropzone
                    accept=".json"
                    label="Drop the solution file here"
                    onFile={(file) => console.log(file.name)}
                />
            </div>

            <Button className="mt-auto">Validate solution</Button>
        </div>
    )
}
