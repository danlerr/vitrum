import { useState } from "react"
import Button from "./Button"
import Dropdown from "./Dropdown"
import SegmentedControl from "./SegmentedControl"

type Source = "benchmark" | "upload"
type ScenarioType = "even" | "random"

/**
 * The content of the side panel in the Load step: the choice of the instance
 * and, at the bottom, the button that starts the validation.
 */
export default function LoadPanel() {
    const [source, setSource] = useState<Source>("benchmark")
    const [scenarioType, setScenarioType] = useState<ScenarioType>("even")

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
                    <Dropdown label="Map" value="Berlin_1_256" detail="256 × 256" />
                ) : (
                    <p className="text-xs text-muted">Map upload: coming soon</p>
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
                        <Dropdown label="Scenario number" value="1" detail="of 25" />
                    </div>
                ) : (
                    <p className="text-xs text-muted">Scenario upload: coming soon</p>
                )}
            </div>

            <Button className="mt-auto">Validate solution</Button>
        </div>
    )
}
