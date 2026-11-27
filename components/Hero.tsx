export default function Hero({ title, subtitle }: { title: string; subtitle?: string }) {
    return (
        <header>
            {/* <div className="lights" /> */}
            <div className="snow relative overflow-hidden bg-pine px-6 py-12 text-center text-white">
                <h1 className="relative font-display text-5xl font-bold sm:text-6xl">{title}</h1>
                {subtitle && (
                    <p className="relative mx-auto mt-3 max-w-md text-white/85">{subtitle}</p>
                )}
            </div>
            <div className="stripe" />
        </header>
    );
}