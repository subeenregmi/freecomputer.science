import { clsx } from "clsx";
import { useId, useState } from "react";
import DemoCanvas from "@/demo/demo-canvas.tsx";
import type { Control, Swatch } from "@/topics/program.ts";
import { programOf } from "@/topics/programs.ts";

const SWATCHES: Record<Swatch, string> = {
	accent: "bg-[#ffd84a]",
	white: "bg-white",
	ink: "bg-(--ink)",
	faint: "bg-(--ink)/25",
};

type DialProps = {
	control: Control;
	value: string;
	onChange: (value: string) => void;
};

function Dial({ control, value, onChange }: DialProps) {
	const id = useId();

	if (control.kind === "choice") {
		return (
			<fieldset className="text-label">
				<legend className="mb-1.5 font-bold">{control.label}</legend>
				<div className="flex flex-wrap gap-1">
					{control.options.map((option) => (
						<label
							key={option}
							className="cursor-pointer border border-white/50 px-2.5 py-1.5 has-checked:border-white has-checked:bg-white has-checked:text-(--ground) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white"
						>
							<input
								type="radio"
								name={id}
								value={option}
								checked={option === value}
								onChange={() => onChange(option)}
								className="sr-only"
							/>
							{option}
						</label>
					))}
				</div>
			</fieldset>
		);
	}

	if (control.kind === "text") {
		return (
			<div className="text-label flex flex-col gap-1.5">
				<div className="flex justify-between gap-3">
					<label htmlFor={id} className="font-bold">
						{control.label}
					</label>
					<span
						className={clsx(value.length === control.longest && "font-bold")}
					>
						{value.length} of {control.longest} letters
					</span>
				</div>
				<input
					id={id}
					type="text"
					value={value}
					maxLength={control.longest}
					autoCapitalize="none"
					autoCorrect="off"
					spellCheck={false}
					onChange={(event) => onChange(event.target.value)}
					className="w-full bg-white px-3 py-2 text-(--ground) max-md:text-base"
				/>
			</div>
		);
	}

	return (
		<div className="text-label flex flex-col gap-1.5">
			<label htmlFor={id} className="font-bold">
				{control.label}
			</label>
			<input
				id={id}
				type="range"
				min={control.min}
				max={control.max}
				step={control.step}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="slider"
			/>
			<div className="flex justify-between" aria-hidden="true">
				<span>{control.low}</span>
				<span>{control.high}</span>
			</div>
		</div>
	);
}

export function HeroKey() {
	const program = programOf("");
	const [value, setValue] = useState(program.control.initial);

	return (
		<div
			data-box="screen"
			data-dial=""
			data-value={value}
			className="invisible flex w-full flex-col gap-4 p-5 in-data-[field=running]:visible motion-reduce:hidden md:w-80"
		>
			<Dial control={program.control} value={value} onChange={setValue} />
			<p className="text-sm leading-snug">
				<strong className="font-semibold">{program.name}.</strong>{" "}
				{program.summary}
			</p>
		</div>
	);
}

type DemoProps = {
	slug: string;
	value: string;
	onChange: (value: string) => void;
};

export function Demo({ slug, value, onChange }: DemoProps) {
	const program = programOf(slug);

	return (
		<figure
			data-box="screen"
			data-scripted
			className="@container flex flex-col gap-5 p-4 md:p-6"
		>
			<div className="grid gap-x-10 gap-y-5 @2xl:grid-cols-[1fr_18rem]">
				<figcaption>
					<strong className="text-xl font-semibold">{program.name}</strong>
					<p className="mt-1 text-base leading-snug text-pretty text-white/85">
						{program.summary}
					</p>
				</figcaption>
				<Dial control={program.control} value={value} onChange={onChange} />
			</div>
			<div className="relative min-h-[28rem] grow max-md:min-h-[27rem]">
				<DemoCanvas slug={slug} program={program} value={value} />
			</div>
			{program.legend.length > 0 && (
				<ul className="text-label flex flex-wrap gap-x-7 gap-y-1">
					{program.legend.map(([swatch, meaning]) => (
						<li key={swatch} className="flex items-center gap-2">
							<span
								aria-hidden="true"
								className={clsx("size-3 rounded-xs", SWATCHES[swatch])}
							/>
							{meaning}
						</li>
					))}
				</ul>
			)}
		</figure>
	);
}
