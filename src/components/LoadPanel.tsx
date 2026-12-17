import Button from "./Button"
import Dropdown from "./Dropdown"
import SegmentedControl from "./SegmentedControl"

/**
 * The content of the side panel in the Load step: the choice of the instance
 * and, at the bottom, the button that starts the validation.
 * Temporary: the values are fixed, until we add the state.
 */
export default function LoadPanel() {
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
                    value="benchmark"
                    onChange={() => {}}
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">Map</span>
                <Dropdown label="Map" value="Berlin_1_256" detail="256 × 256" />
            </div>

            <div className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">Scenario</span>
                <div className="flex gap-2">
                    <SegmentedControl
                        label="Scenario type"
                        options={[
                            { value: "even", label: "Even" },
                            { value: "random", label: "Random" },
                        ]}
                        value="even"
                        onChange={() => {}}
                        className="shrink-0"
                    />
                    <Dropdown label="Scenario number" value="1" detail="of 25" />
                </div>
            </div>

            <Button className="mt-auto">Validate solution</Button>
        </div>
    )
}
