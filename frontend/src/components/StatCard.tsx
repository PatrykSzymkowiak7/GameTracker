interface StatCardProps {
    title: string;
    value: string | number;
    description: string;
}

function StatCard(props: StatCardProps){
    return (
        <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-800 p-5">
            <div className="text-sm font-medium text-slate-400">
                {props.title}
            </div>
            <div className="mt-2 text-3xl font-bold text-white">
                {props.value}
            </div>
            <div className="mt-1 text-sm text-slate-400">
                {props.description}
            </div>
        </div>
    )
}

export default StatCard;