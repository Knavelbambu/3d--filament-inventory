import React, { useState, useEffect } from 'react';
import ExcelJS from 'exceljs';

const initialInventory = [];

export default function App() {
  const [inventory, setInventory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('filamentInventory')) || initialInventory;
    } catch {
      return initialInventory;
    }
  });
const [usageHistory, setUsageHistory] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('filamentUsageHistory')) || [];
  } catch {
    return [];
  }
});

useEffect(() => {
  localStorage.setItem(
    'filamentUsageHistory',
    JSON.stringify(usageHistory)
  );
}, [usageHistory]);

const [allowancePercent, setAllowancePercent] = useState(() => {
  const saved = localStorage.getItem('filamentAllowancePercent');

  if (saved === null) return 2;

  const parsed = Number(saved);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 2;
});

useEffect(() => {
  localStorage.setItem(
    'filamentAllowancePercent',
    String(allowancePercent)
  );
}, [allowancePercent]);
  const [page, setPage] = useState('Dashboard');
  const [reportType, setReportType] = useState('All Inventory');
const [reportSort, setReportSort] = useState('brand');
const [reportSortSecondary, setReportSortSecondary] = useState('');
 const [reportBrand, setReportBrand] = useState('');
const [reportMaterial, setReportMaterial] = useState('');
const [reportColor, setReportColor] = useState(''); 
  const [reportSortDirection, setReportSortDirection] = useState('asc');
  const [search, setSearch] = useState('');
const [brandFilter, setBrandFilter] = useState('');
const [materialFilter, setMaterialFilter] = useState('');
const [colorFilter, setColorFilter] = useState('');
  const [colorFamilyFilter, setColorFamilyFilter] = useState('');
  const [sortBy, setSortBy] = useState('brand');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    brand: '',
    material: 'PLA',
    color: '',
colorHex: '#808080',  
    weight: '1000',
    cost: '',
    quantity: '1'
  });
 const [materials, setMaterials] = useState(() => {
    const defaults = [
      'PLA', 'PLA+', 'PLA 2.0', 'PETG', 'PETG HF',
      'PETG 2.0', 'ABS', 'ASA', 'TPU', 'PA', 'PC',
      'PVA', 'Other'
    ];

    try {
      const saved = JSON.parse(
        localStorage.getItem('filamentMaterials')
      ) || [];

      return saved.length > 0 ? saved : defaults;
    } catch {
      return defaults;
    }
  });

  useEffect(() => {
    localStorage.setItem('filamentMaterials', JSON.stringify(materials));
  }, [materials]);
  const [brands, setBrands] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('filamentBrands')) || [];
  } catch {
    return [];
  }
});

useEffect(() => {
  localStorage.setItem('filamentBrands', JSON.stringify(brands));
}, [brands]);
  const [colors, setColors] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('filamentColors')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('filamentColors', JSON.stringify(colors));
  }, [colors]);
  const defaultColorFamilies = [
  'Black',
  'White',
  'Gray',
  'Red',
  'Orange',
  'Yellow',
  'Green',
  'Blue',
  'Purple',
  'Pink',
  'Brown'
];
  const [colorFamilies, setColorFamilies] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('filamentColorFamilies')) || {};
  } catch {
    return {};
  }
});

useEffect(() => {
  localStorage.setItem(
    'filamentColorFamilies',
    JSON.stringify(colorFamilies)
  );
}, [colorFamilies]);
  useEffect(() => {
    localStorage.setItem('filamentInventory', JSON.stringify(inventory));
  }, [inventory]);

  const totalSpools = inventory.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const totalWeight = inventory.reduce(
    (sum, item) => sum + item.remaining * item.quantity, 0
  );

  const totalValue = inventory.reduce(
    (sum, item) => sum + item.remaining * item.cost / item.weight * item.quantity, 0
  );
 function assignColorFamily(color, family) {
  setColorFamilies(old => ({
    ...old,
    [color]: family
  }));
} 
function recordUsage(spoolId, gramsUsed, source = 'Manual') {
  const estimatedGrams = Number(gramsUsed);

  if (!Number.isFinite(estimatedGrams) || estimatedGrams <= 0) {
    window.alert('Enter a valid usage amount.');
    return;
  }

  const spool = inventory.find(item => item.id === spoolId);

  if (!spool) {
    window.alert('Spool not found.');
    return;
  }

  const allowanceGrams = estimatedGrams * allowancePercent / 100;
  const totalDeducted = estimatedGrams + allowanceGrams;

  if (totalDeducted > spool.remaining) {
    window.alert('Not enough filament remaining on this spool.');
    return;
  }

  setInventory(old =>
    old.map(item =>
      item.id === spoolId
        ? { ...item, remaining: item.remaining - totalDeducted }
        : item
    )
  );

  setUsageHistory(old => [
    {
      id: crypto.randomUUID(),
      spoolId,
      date: new Date().toISOString(),
      source,
      estimatedGrams,
      allowancePercent,
      allowanceGrams,
      totalDeductedGrams: totalDeducted
    },
    ...old
  ]);
}
  function handleRecordUsage(spoolId) {
  const gramsUsed = window.prompt(
    'How many grams did this spool use?'
  );

  if (gramsUsed === null) return;

  recordUsage(spoolId, gramsUsed);
}
  function addFilament(e) {
    e.preventDefault();

    const weight = Number(form.weight);
    const cost = Number(form.cost);
    const quantity = Number(form.quantity);
if (
  form.material.trim() &&
  !materials.includes(form.material.trim())
) {
  setMaterials(old => [...old, form.material.trim()]);
}
   
    if (!form.brand.trim() || !form.color.trim() ||
        weight <= 0 || cost < 0 || quantity <= 0) return;
const newBrand = form.brand.trim();

setBrands(old =>
  old.some(b => b.toLowerCase() === newBrand.toLowerCase())
    ? old
    : [...old, newBrand]
);
    const newColor = form.color.trim();

setColors(old =>
  old.some(c => c.toLowerCase() === newColor.toLowerCase())
    ? old
    : [...old, newColor]
);
   const newSpools = Array.from({ length: quantity }, () => ({
  id: crypto.randomUUID(),
  brand: form.brand.trim(),
  material: form.material,
  color: form.color.trim(),
  colorHex: form.colorHex,
  weight,
  remaining: weight,
  cost,
  quantity: 1
}));

setInventory(old => [...old, ...newSpools]);

    setForm({
      brand: '',
      material: 'PLA',
      color: '',
colorHex: '#808080',
      weight: '1000',
      cost: '',
      quantity: '1'
    });

    setShowForm(false);
  }
  function updateFilament(e) {
  e.preventDefault();

  const weight = Number(form.weight);
  const cost = Number(form.cost);

  if (
    !form.brand.trim() ||
    !form.material.trim() ||
    !form.color.trim() ||
    weight <= 0 ||
    cost < 0
  ) {
    return;
  }

  setInventory(old =>
    old.map(item =>
      item.id === editingId
        ? {
            ...item,
            brand: form.brand.trim(),
            material: form.material.trim(),
            color: form.color.trim(),
            colorHex: form.colorHex,
            weight,
            cost
          }
        : item
    )
  );

  setEditingId(null);
  setShowForm(false);
}
  function handleEdit(item) {
    setForm({
      brand: item.brand,
      material: item.material,
      color: item.color,
      colorHex: item.colorHex || '#808080',
      weight: String(item.weight),
      cost: String(item.cost),
      quantity: '1'
    });

    setEditingId(item.id);
    setShowForm(true);
  }

  function handleDelete(id) {
    if (!window.confirm('Delete this spool? This cannot be undone.')) {
      return;
    }

    setInventory(old => old.filter(item => item.id !== id));
  }
  function renameListItem(type, oldValue) {
    const newValue = window.prompt(
      `Rename ${type}:`,
      oldValue
    );

    if (!newValue || !newValue.trim()) return;

    const trimmed = newValue.trim();

    const currentList =
      type === 'brand' ? brands :
      type === 'material' ? materials :
      colors;

    if (
      currentList.some(
        value =>
          value.toLowerCase() === trimmed.toLowerCase() &&
          value !== oldValue
      )
    ) {
      window.alert('That option already exists.');
      return;
    }

    if (type === 'brand') {
      setBrands(old => old.map(value =>
        value === oldValue ? trimmed : value
      ));
    } else if (type === 'material') {
      setMaterials(old => old.map(value =>
        value === oldValue ? trimmed : value
      ));
    } else {
      setColors(old => old.map(value =>
        value === oldValue ? trimmed : value
      ));
    }

    setInventory(old => old.map(item =>
      item[type] === oldValue
        ? { ...item, [type]: trimmed }
        : item
    ));
  }

  function deleteListItem(type, value) {
    const usedCount = inventory.filter(
      item => item[type] === value
    ).length;

    const warning = usedCount > 0
      ? `This option is used by ${usedCount} spool record(s). The spools will NOT be deleted. Continue?`
      : 'Delete this saved option?';

    if (!window.confirm(warning)) return;

    if (type === 'brand') {
      setBrands(old => old.filter(item => item !== value));
    } else if (type === 'material') {
      setMaterials(old => old.filter(item => item !== value));
    } else {
      setColors(old => old.filter(item => item !== value));
    }
  }
  const filtered = inventory.filter(item => {
  const matchesSearch =
    `${item.brand} ${item.material} ${item.color}`
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesBrand =
    !brandFilter || item.brand === brandFilter;

  const matchesMaterial =
    !materialFilter || item.material === materialFilter;

  const matchesColor =
    !colorFilter || item.color === colorFilter;
  const matchesColorFamily =
  !colorFamilyFilter ||
  colorFamilies[item.color] === colorFamilyFilter;
  return (
  matchesSearch &&
  matchesBrand &&
  matchesMaterial &&
  matchesColor &&
  matchesColorFamily
);
});
const sorted = [...filtered].sort((a, b) => {
  switch (sortBy) {
    case 'brand':
      return a.brand.localeCompare(b.brand);
    case 'material':
      return a.material.localeCompare(b.material);
    case 'color':
      return a.color.localeCompare(b.color);
    case 'most':
      return b.remaining - a.remaining;
    case 'least':
      return a.remaining - b.remaining;
    case 'highest':
      return b.cost - a.cost;
    case 'lowest':
      return a.cost - b.cost;
    default:
      return 0;
  }
});
  const reportItems = inventory
  .filter(item => {
    if (reportType === 'Opened Spools') {
      return item.remaining < item.weight;
    }

    if (reportType === 'Unopened Spools') {
      return item.remaining >= item.weight;
    }

   if (reportBrand && item.brand !== reportBrand) {
  return false;
}

if (reportMaterial && item.material !== reportMaterial) {
  return false;
}

if (reportColor && item.color !== reportColor) {
  return false;
}

return true;
  })
  .sort((a, b) => {
    const compareValues = (field) => {
      if (!field) return 0;

      if (field === 'remaining' || field === 'weight' || field === 'cost') {
        return a[field] - b[field];
      }

      return String(a[field] || '').localeCompare(
        String(b[field] || '')
      );
    };

    const primaryComparison = compareValues(reportSort);
const secondaryComparison = compareValues(reportSortSecondary);

return (
  (primaryComparison || secondaryComparison) *
  (reportSortDirection === 'desc' ? -1 : 1)
);
  });
  async function handleDownloadExcel() {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Filament Inventory');

  worksheet.columns = [
    { header: 'Brand', key: 'brand', width: 20 },
    { header: 'Material', key: 'material', width: 18 },
    { header: 'Color', key: 'color', width: 20 },
    { header: 'Original Weight (g)', key: 'weight', width: 18 },
    { header: 'Remaining (g)', key: 'remaining', width: 16 },
    { header: '% Remaining', key: 'percentage', width: 15 },
    { header: 'Purchase Price', key: 'cost', width: 16 }
  ];

  reportItems.forEach(item => {
    const row = worksheet.addRow({
      brand: item.brand,
      material: item.material,
      color: item.color,
      weight: item.weight,
      remaining: item.remaining,
      percentage: item.remaining / item.weight,
      cost: item.cost
    });

    const hex = String(item.colorHex || '#808080')
      .replace('#', '')
      .toUpperCase();

    if (/^[0-9A-F]{6}$/.test(hex)) {
      row.getCell('color').fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF' + hex }
      };
    }
  });

  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFD9EAF7' }
  };

  worksheet.getColumn('percentage').numFmt = '0.0%';
  worksheet.getColumn('cost').numFmt = '$0.00';

  worksheet.views = [{ state: 'frozen', ySplit: 1 }];
  worksheet.autoFilter = 'A1:G1';

  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `${reportType.replace(/ /g, '_')}.xlsx`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
  function handleDownloadCSV() {
  const headers = [
    'Brand',
    'Material',
    'Color',
    'Original Weight (g)',
    'Remaining (g)',
    'Percentage Remaining',
    'Purchase Price'
  ];

  const rows = reportItems.map(item => [
    item.brand,
    item.material,
    item.color,
    item.weight,
    item.remaining,
    ((item.remaining / item.weight) * 100).toFixed(1) + '%',
    item.cost.toFixed(2)
  ]);

  const escapeCSV = value =>
    `"${String(value ?? '').replace(/"/g, '""')}"`;

  const csv = [
    headers,
    ...rows
  ].map(row => row.map(escapeCSV).join(',')).join('\n');

  const blob = new Blob(
    ['\uFEFF' + csv],
    { type: 'text/csv;charset=utf-8;' }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `${reportType.replace(/ /g, '_')}.csv`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

function handlePrintReport() {
  const printWindow = window.open('', '_blank');

  if (!printWindow) {
    window.alert('Please allow pop-ups to print reports.');
    return;
  }

  const escapeHTML = value =>
    String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);

  const tableRows = reportItems.map(item => `
    <tr>
      <td>${escapeHTML(item.brand)}</td>
      <td>${escapeHTML(item.material)}</td>
      <td>
  <span style="
    display:inline-block;
    width:18px;
    height:18px;
    background-color:${escapeHTML(item.colorHex || '#808080')};
    border:1px solid #888;
    border-radius:4px;
    vertical-align:middle;
    margin-right:8px;
  "></span>
  ${escapeHTML(item.color)}
</td>
      <td>${item.weight} g</td>
      <td>${item.remaining} g</td>
      <td>${((item.remaining / item.weight) * 100).toFixed(1)}%</td>
      <td>$${item.cost.toFixed(2)}</td>
    </tr>
  `).join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${escapeHTML(reportType)}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 25px;
        }
    * {
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}
        h1 {
          margin-bottom: 5px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }

        th, td {
          border: 1px solid #ccc;
          padding: 8px;
          text-align: left;
        }

        th {
          background: #eeeeee;
        }

        @media print {
          body {
            padding: 0;
          }
        }
      </style>
    </head>
    <body>
      <h1>Filament Manager</h1>
      <h2>${escapeHTML(reportType)}</h2>
      <p>Total Spools: ${reportItems.length}</p>
      <p>Report Date: ${new Date().toLocaleDateString()}</p>

      <table>
        <thead>
          <tr>
            <th>Brand</th>
            <th>Material</th>
            <th>Color</th>
            <th>Original Weight</th>
            <th>Remaining</th>
            <th>% Remaining</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>

      <script>
        window.onload = function() {
          window.print();
        };
      <\/script>
    </body>
    </html>
  `);

  printWindow.document.close();
}
  const averageCost = {};
  inventory.forEach(item => {
    const key = `${item.brand}|||${item.material}`;
    if (!averageCost[key]) averageCost[key] = { cost: 0, weight: 0 };
    averageCost[key].cost += item.cost * item.quantity;
    averageCost[key].weight += item.weight * item.quantity;
  });

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>🧵 Filament Manager</h2>
        <p className="subtitle">3D PRINTING INVENTORY</p>

        {['Dashboard', 'Inventory', 'Reports', 'Printers', 'Usage History', 'Settings'].map(item => (
          <button
            key={item}
            className={page === item ? 'nav active' : 'nav'}
            onClick={() => setPage(item)}
          >
            {item}
          </button>
        ))}

        <div className="sidebar-footer">Version 1.0</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{page}</h1>
            <p>Manage your 3D printing materials</p>
          </div>
          <button className="primary" onClick={() => setShowForm(true)}>
            + Add Filament
          </button>
        </header>

        {page === 'Dashboard' && (
          <>
            <section className="stats">
              <div className="stat">
                <span>Total Spools</span>
                <strong>{totalSpools}</strong>
              </div>
              <div className="stat">
                <span>Filament Remaining</span>
                <strong>{(totalWeight / 1000).toFixed(2)} kg</strong>
              </div>
              <div className="stat">
                <span>Inventory Value</span>
                <strong>${totalValue.toFixed(2)}</strong>
              </div>
            </section>

            <section className="panel">
              <h2>Recent Inventory</h2>
              <InventoryTable
  items={filtered.slice(0, 8)}
  onEdit={handleEdit}
  onDelete={handleDelete}
  onRecordUsage={handleRecordUsage}
/>
            </section>
          </>
        )}
{page === 'Usage History' && (
  <section className="panel">
    <h2>Filament Usage History</h2>

    {usageHistory.length === 0 ? (
      <p>No filament usage has been recorded yet.</p>
    ) : (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Spool</th>
              <th>Source</th>
              <th>Estimated Used</th>
              <th>Allowance</th>
              <th>Total Deducted</th>
            </tr>
          </thead>
          <tbody>
            {usageHistory.map(entry => {
              const spool = inventory.find(
                item => item.id === entry.spoolId
              );

              return (
                <tr key={entry.id}>
                  <td>{new Date(entry.date).toLocaleString()}</td>
                  <td>
                    {spool
                      ? `${spool.brand} / ${spool.material} / ${spool.color}`
                      : 'Spool no longer in inventory'}
                  </td>
                  <td>{entry.source}</td>
                  <td>{entry.estimatedGrams.toFixed(1)} g</td>
                  <td>{entry.allowanceGrams.toFixed(1)} g</td>
                  <td>{entry.totalDeductedGrams.toFixed(1)} g</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </section>
)}
       {page === 'Inventory' && (
  <section className="panel">
    <div className="panel-heading">
      <h2>Filament Inventory</h2>

      <input
        placeholder="Search brand, material or color..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <select
        value={brandFilter}
        onChange={e => setBrandFilter(e.target.value)}
      >
        <option value="">All Brands</option>
        {brands.map(brand => (
          <option key={brand} value={brand}>{brand}</option>
        ))}
      </select>

      <select
        value={materialFilter}
        onChange={e => setMaterialFilter(e.target.value)}
      >
        <option value="">All Materials</option>
        {materials.map(material => (
          <option key={material} value={material}>{material}</option>
        ))}
      </select>

      <select
  value={colorFilter}
  onChange={e => setColorFilter(e.target.value)}
>
  <option value="">All Colors</option>
  {colors.map(color => (
    <option key={color} value={color}>{color}</option>
  ))}
</select>

<select
  value={colorFamilyFilter}
  onChange={e => setColorFamilyFilter(e.target.value)}
>
  <option value="">All Color Families</option>
  {defaultColorFamilies.map(family => (
    <option key={family} value={family}>
      {family}
    </option>
  ))}
</select>
  <select      
  value={sortBy}
  onChange={e => setSortBy(e.target.value)}
>
  <option value="brand">Brand (A-Z)</option>
  <option value="material">Material (A-Z)</option>
  <option value="color">Color (A-Z)</option>
  <option value="most">Most Remaining</option>
  <option value="least">Least Remaining</option>
  <option value="highest">Highest Cost</option>
  <option value="lowest">Lowest Cost</option>
</select>
    </div>

    <InventoryTable
      items={sorted}
      onEdit={handleEdit}
      onDelete={handleDelete}
     onRecordUsage={handleRecordUsage}
    />
  </section>
)}
    {page === 'Reports' && (
  <section className="panel">
    <h2>Filament Inventory Reports</h2>

    <div className="panel-heading">
      <select
        value={reportType}
        onChange={e => setReportType(e.target.value)}
      >
        <option>All Inventory</option>
        <option>Opened Spools</option>
        <option>Unopened Spools</option>
      </select>

      <select
        value={reportSort}
        onChange={e => setReportSort(e.target.value)}
      >
        <option value="brand">Sort by Brand</option>
        <option value="color">Sort by Color</option>
        <option value="material">Sort by Material</option>
        <option value="remaining">Remaining Weight</option>
        <option value="weight">Original Weight</option>
        <option value="cost">Purchase Price</option>
      </select>

      <select
        value={reportSortSecondary}
        onChange={e => setReportSortSecondary(e.target.value)}
      >
        <option value="">No Secondary Sort</option>
        <option value="brand">Then Brand</option>
        <option value="color">Then Color</option>
        <option value="material">Then Material</option>
        <option value="remaining">Then Remaining Weight</option>
        <option value="cost">Then Purchase Price</option>
      </select>
      <select
  value={reportSortDirection}
  onChange={e => setReportSortDirection(e.target.value)}
>
  <option value="asc">Ascending</option>
  <option value="desc">Descending</option>
</select>
    </div>
<div className="panel-heading">
  <select
    value={reportBrand}
    onChange={e => setReportBrand(e.target.value)}
  >
    <option value="">All Brands</option>
    {[...new Set(inventory.map(item => item.brand).filter(Boolean))]
      .sort()
      .map(brand => (
        <option key={brand} value={brand}>{brand}</option>
      ))}
  </select>

  <select
    value={reportMaterial}
    onChange={e => setReportMaterial(e.target.value)}
  >
    <option value="">All Materials</option>
    {[...new Set(inventory.map(item => item.material).filter(Boolean))]
      .sort()
      .map(material => (
        <option key={material} value={material}>{material}</option>
      ))}
  </select>

  <select
    value={reportColor}
    onChange={e => setReportColor(e.target.value)}
  >
    <option value="">All Colors</option>
    {[...new Set(inventory.map(item => item.color).filter(Boolean))]
      .sort()
      .map(color => (
        <option key={color} value={color}>{color}</option>
      ))}
  </select>
</div>
    <div className="panel-heading">
  <h3>{reportType} ({reportItems.length} spools)</h3>

  <button onClick={handleDownloadCSV}>
    Download CSV
  </button>
<button onClick={handleDownloadExcel}>
  Download Excel
</button>
  <button onClick={handlePrintReport}>
    Print Report
  </button>
</div>

    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Brand</th>
            <th>Material</th>
            <th>Color</th>
            <th>Original Weight</th>
            <th>Remaining</th>
            <th>% Remaining</th>
            <th>Purchase Price</th>
          </tr>
        </thead>

        <tbody>
          {reportItems.map(item => (
            <tr key={item.id}>
              <td>{item.brand}</td>
              <td>{item.material}</td>
              <td>
  <span
    style={{
      display: 'inline-block',
      width: '18px',
      height: '18px',
      backgroundColor: item.colorHex || '#808080',
      border: '1px solid #888',
      borderRadius: '4px',
      verticalAlign: 'middle',
      marginRight: '8px'
    }}
  />
  {item.color}
</td>
              <td>{item.weight} g</td>
              <td>{item.remaining} g</td>
              <td>
                {((item.remaining / item.weight) * 100).toFixed(1)}%
              </td>
              <td>${item.cost.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {reportItems.length === 0 && (
      <p>No spools found in this report.</p>
    )}
  </section>
)}    
        {page === 'Printers' && (
          <section className="panel">
            <h2>Connected Printers</h2>
            <div className="printer">
              <strong>Bambu Lab P2S + AMS 2 pro</strong>
              <p>Automatic usage tracking: Planned</p>
            </div>
            <div className="printer">
              <strong>Snapmaker U1</strong>
              <p>Automatic usage tracking: Planned</p>
            </div>
          </section>
        )}

        {page === 'Settings' && (
          <section className="panel">
            <h2>Settings</h2>
            <p>Inventory data is currently saved in this browser.</p>
            <div className="form-group">
  <label>Filament Usage Safety Allowance (%)</label>
  <input
    type="number"
    min="0"
    max="50"
    step="0.5"
    value={allowancePercent}
    onChange={e => {
      const value = Number(e.target.value);
      if (e.target.value !== '' && value >= 0 && value <= 50) {
        setAllowancePercent(value);
      }
    }}
  />
  <p>
    Extra percentage deducted from estimated filament usage.
    Current allowance: {allowancePercent}%
  </p>
</div>
            <p>Windows 11 companion integration: Planned.</p>

            <h2>Manage Lists</h2>
            <p>Rename or delete saved options without deleting your spool records.</p>

            <h3>Brands</h3>
            {brands.map(brand => (
              <div key={brand} className="form-actions">
                <span>{brand}</span>
                <button type="button" className="secondary" onClick={() => renameListItem('brand', brand)}>Rename</button>
                <button type="button" className="secondary" onClick={() => deleteListItem('brand', brand)}>Delete</button>
              </div>
            ))}

            <h3>Materials</h3>
            {materials.map(material => (
              <div key={material} className="form-actions">
                <span>{material}</span>
                <button type="button" className="secondary" onClick={() => renameListItem('material', material)}>Rename</button>
                <button type="button" className="secondary" onClick={() => deleteListItem('material', material)}>Delete</button>
              </div>
            ))}

            <h3>Colors</h3>
            {colors.map(color => (
  <div key={color} className="form-actions">
    <span>{color}</span>

    <select
      value={colorFamilies[color] || ''}
      onChange={e => assignColorFamily(color, e.target.value)}
    >
      <option value="">Choose Family</option>
      {defaultColorFamilies.map(family => (
        <option key={family} value={family}>
          {family}
        </option>
      ))}
    </select>

    <button
      type="button"
      className="secondary"
      onClick={() => renameListItem('color', color)}
    >
      Rename
    </button>

    <button
      type="button"
      className="secondary"
      onClick={() => deleteListItem('color', color)}
    >
      Delete
    </button>
  </div>
))}
          </section>
        )}

        {showForm && (
          <div className="modal">
            <form
  className="form"
  onSubmit={editingId ? updateFilament : addFilament}
>
              <h2>{editingId ? 'Edit Filament' : 'Add Filament'}</h2>

            <label>Brand</label>
<select
  value={brands.includes(form.brand) ? form.brand : '__custom__'}
  onChange={e => {
    if (e.target.value === '__custom__') {
      setForm({...form, brand: ''});
    } else {
      setForm({...form, brand: e.target.value});
    }
  }}
  required
>
  <option value="">Select Brand</option>
  {brands.map(brand => (
    <option key={brand} value={brand}>{brand}</option>
  ))}
  <option value="__custom__">+ Add New Brand</option>
</select>

{(!brands.includes(form.brand) || form.brand === '') && (
  <input
    required
    placeholder="Type new brand"
    value={form.brand}
    onChange={e => setForm({...form, brand: e.target.value})}
  />
)}

              <label>Material</label>
              <div>
  <select
    value={materials.includes(form.material) ? form.material : '__custom__'}
    onChange={e => {
      if (e.target.value === '__custom__') {
        setForm({...form, material: ''});
      } else {
        setForm({...form, material: e.target.value});
      }
    }}
  >
    {materials.map(m => (
      <option key={m} value={m}>{m}</option>
    ))}
    <option value="__custom__">+ Add New Material Type</option>
  </select>

  {form.material === '' && (
    <input
      type="text"
      placeholder="Type new material"
      value={form.material}
      onChange={e => setForm({...form, material: e.target.value})}
    />
  )}
</div>

              <label>Color</label>
<select
  value={colors.includes(form.color) ? form.color : '__custom__'}
  onChange={e => {
    if (e.target.value === '__custom__') {
      setForm({...form, color: ''});
    } else {
      setForm({...form, color: e.target.value});
    }
  }}
  required
>
   <option value="">Select Color</option>
  {colors.map(color => (
    <option key={color} value={color}>{color}</option>
  ))}
  <option value="__custom__">+ Add New Color</option>
</select>

{(!colors.includes(form.color) || form.color === '') && (
  <input
    required
    placeholder="Type new color"
    value={form.color}
    onChange={e => setForm({...form, color: e.target.value})}
  />
)}
<label>Choose Actual Color</label>
<div className="color-picker-row">
  <input
    type="color"
    value={form.colorHex}
    onChange={e =>
      setForm({...form, colorHex: e.target.value})
    }
  />
  <span>{(form.colorHex || '#808080').toUpperCase()}</span>
</div>
              <label>Original spool weight (grams)</label>
              <input required type="number" min="1" value={form.weight}
                onChange={e => setForm({...form, weight: e.target.value})} />

              <label>Purchase price ($)</label>
              <input required type="number" min="0" step="0.01"
                value={form.cost}
                onChange={e => setForm({...form, cost: e.target.value})} />

              <label>Quantity purchased</label>
              <input required type="number" min="1" value={form.quantity}
                onChange={e => setForm({...form, quantity: e.target.value})} />

              <div className="form-actions">
               <button
  type="button"
  className="secondary"
  onClick={() => {
    setShowForm(false);
    setEditingId(null);
  }}
>
  Cancel
</button>
                <button className="primary" type="submit">Save Filament</button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

function InventoryTable({ items, onEdit, onDelete, onRecordUsage }) {
  if (!items.length) return <p className="empty">No filament added yet.</p>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Brand</th>
            <th>Material</th>
            <th>Color</th>
            <th>Remaining</th>
            <th>Purchase Price</th>
        <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>{item.brand}</td>
              <td>{item.material}</td>
              <td>
  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <span
      style={{
        display: 'inline-block',
        width: '20px',
        height: '20px',
        borderRadius: '4px',
        backgroundColor: item.colorHex || '#808080',
        border: '1px solid #999'
      }}
    />
    {item.color}
  </div>
</td>
              <td>{item.remaining} g</td>
              <td>${item.cost.toFixed(2)}</td>
           <td>
  <button
    type="button"
    className="secondary"
    onClick={() => onEdit(item)}
  >
    Edit
  </button>
<button
  type="button"
  className="secondary"
  onClick={() => onRecordUsage(item.id)}
>
  Record Usage
</button>
  <button
    type="button"
    className="secondary"
    onClick={() => onDelete(item.id)}
  >
    Delete
  </button>
</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
