import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = { protein: '#3b82f6', carbs: '#f59e0b', fats: '#10b981' };

export default function MacroDonut({ protein, carbs, fats, calories }) {
  const data = [
    { name: 'Protein', value: protein * 4, grams: protein },
    { name: 'Carbs', value: carbs * 4, grams: carbs },
    { name: 'Fats', value: fats * 9, grams: fats },
  ];

  const colorArr = [COLORS.protein, COLORS.carbs, COLORS.fats];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={3} dataKey="value">
              {data.map((_, i) => <Cell key={i} fill={colorArr[i]} />)}
            </Pie>
            <Tooltip formatter={(value, name, props) => [`${props.payload.grams}g`, name]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-2xl font-bold text-white">{calories}</p>
          <p className="text-xs text-gray-400">kcal</p>
        </div>
      </div>

      <div className="flex gap-4 mt-3">
        {data.map((d, i) => (
          <div key={d.name} className="flex items-center gap-1.5 text-sm">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colorArr[i] }} />
            <span className="text-gray-300">{d.name}</span>
            <span className="font-semibold text-white">{d.grams}g</span>
          </div>
        ))}
      </div>
    </div>
  );
}
