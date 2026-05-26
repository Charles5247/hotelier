const fs = require("fs");
const path = require("path");

function patchFile(filePath, patchFn) {
  const abs = path.resolve(filePath);
  const content = fs.readFileSync(abs, "utf8");
  const updated = patchFn(content);
  if (updated !== content) {
    fs.writeFileSync(abs, updated, "utf8");
    console.log(`Patched ${filePath}`);
  } else {
    console.log(`No changes for ${filePath}`);
  }
}

patchFile("src/app/pos/page.tsx", (text) => {
  let updated = text;
  updated = updated.replace(
    /className="([^"]+)"\s+style=\{\{\s*fontFamily:\s*'Playfair Display, Georgia, serif'\s*\}\}/g,
    (_, cls) => `className="${cls} font-display"`,
  );

  const replacements = [
    [
      '<input placeholder="Guest name (optional)" value={guestName} onChange={e => setGuestName(e.target.value)}',
      '<input aria-label="Guest name" title="Guest name" placeholder="Guest name (optional)" value={guestName} onChange={e => setGuestName(e.target.value)}',
    ],
    [
      "<select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}",
      '<select aria-label="Payment method" title="Payment method" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}',
    ],
    [
      '<input placeholder="Room number (required) *" value={guestRoom} onChange={e => setGuestRoom(e.target.value)}',
      '<input aria-label="Room number" title="Room number" placeholder="Room number (required) *" value={guestRoom} onChange={e => setGuestRoom(e.target.value)}',
    ],
    [
      '<textarea\n                    placeholder="Special requests (optional)"\n                    value={specialNote}\n                    onChange={e => setSpecialNote(e.target.value)}',
      '<textarea\n                    aria-label="Special requests"\n                    title="Special requests"\n                    placeholder="Special requests (optional)"\n                    value={specialNote}\n                    onChange={e => setSpecialNote(e.target.value)}',
    ],
  ];
  replacements.forEach(([oldVal, newVal]) => {
    if (updated.includes(oldVal)) {
      updated = updated.split(oldVal).join(newVal);
    } else {
      console.log(
        `Warning: did not find pattern in pos page: ${oldVal.slice(0, 80)}`,
      );
    }
  });

  updated = updated.replace(
    '<select\n                        value={order.status}\n                        onChange={e => updateOrderStatus(order.id, e.target.value)}\n                        className="border border-[#EDE5D8] rounded-lg px-3 py-1.5 text-xs bg-white text-[#1a1a1a] focus:outline-none focus:border-[#C9A96E] cursor-pointer"',
    '<select\n                        aria-label="Update order status"\n                        title="Update order status"\n                        value={order.status}\n                        onChange={e => updateOrderStatus(order.id, e.target.value)}\n                        className="border border-[#EDE5D8] rounded-lg px-3 py-1.5 text-xs bg-white text-[#1a1a1a] focus:outline-none focus:border-[#C9A96E] cursor-pointer"',
  );

  return updated;
});

patchFile("src/app/dashboard/admin/orders/page.tsx", (text) => {
  let updated = text;
  updated = updated.replace(
    '<button\n          onClick={() => setViewing(row)}\n          className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"\n        >\n          <Eye size={14} />\n        </button>',
    '<button\n          aria-label="View order details"\n          onClick={() => setViewing(row)}\n          className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"\n        >\n          <Eye size={14} />\n        </button>',
  );
  if (updated === text) {
    console.log("Warning: admin page button pattern not found");
  }
  return updated;
});

patchFile("src/app/dashboard/vendor/page.tsx", (text) => {
  let updated = text;
  const insertPoint =
    '  const [activeTab, setActiveTab] = useState<\n    "overview" | "services" | "orders"\n  >(\"overview\");\n\n  return (';
  if (updated.includes(insertPoint)) {
    updated = updated.replace(
      insertPoint,
      '  const [activeTab, setActiveTab] = useState<\n    "overview" | "services" | "orders"\n  >(\"overview\");\n\n  const chartHeightClasses = [\n    "h-[60%]",\n    "h-[80%]",\n    "h-[45%]",\n    "h-[90%]",\n    "h-[70%]",\n    "h-[100%]",\n    "h-[55%]",\n  ];\n\n  const getSoldWidthClass = (sold: number) => {\n    if (sold <= 10) return "w-[20%]";\n    if (sold <= 20) return "w-1/4";\n    if (sold <= 30) return "w-1/3";\n    if (sold <= 40) return "w-1/2";\n    if (sold <= 50) return "w-2/3";\n    return "w-full";\n  };\n\n  return (',
    );
  } else {
    console.log("Warning: vendor page insert point not found");
  }

  const heightsBlock =
    '                      const heights = [60, 80, 45, 90, 70, 100, 55];\n                      return (\n                        <div\n                          key={day}\n                          className="flex-1 flex flex-col items-center gap-1"\n                        >\n                          <div\n                            className="w-full bg-amber-600 hover:bg-amber-500 rounded-t transition-colors"\n                            style={{ height: `${heights[i]}%` }}\n                          />\n                          <span className="text-xs text-gray-500">{day}</span>\n                        </div>\n                      );';
  const heightsReplacement =
    '                      return (\n                        <div\n                          key={day}\n                          className="flex-1 flex flex-col items-center gap-1"\n                        >\n                          <div\n                            className={`w-full bg-amber-600 hover:bg-amber-500 rounded-t transition-colors ${chartHeightClasses[i]}`}\n                          />\n                          <span className="text-xs text-gray-500">{day}</span>\n                        </div>\n                      );';
  if (updated.includes(heightsBlock)) {
    updated = updated.replace(heightsBlock, heightsReplacement);
  } else {
    console.log("Warning: vendor page heights block not found");
  }

  const widthBlock =
    '                            <div\n                              className="h-1 bg-amber-600 rounded-full"\n                              style={{\n                                width: `${(p.sold / 60) * 100}%`,\n                                maxWidth: "120px",\n                              }}\n                            />';
  const widthReplacement =
    "                            <div\n                              className={`h-1 bg-amber-600 rounded-full max-w-[120px] ${getSoldWidthClass(p.sold)}`}\n                            />";
  if (updated.includes(widthBlock)) {
    updated = updated.replace(widthBlock, widthReplacement);
  } else {
    console.log("Warning: vendor page width block not found");
  }

  return updated;
});
