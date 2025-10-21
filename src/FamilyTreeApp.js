import React, { useEffect, useMemo, useRef, useState } from "react";

/* LocalStorage keys */
const LS_TREE_KEY = "gp_tree_data";

/* Sample initial tree (only used if none in LS) */
const sampleData = {
  id: "root",
  name: "Nguyễn Văn A",
  birth: "1945",
  death: "2010",
  gender: "Nam",
  hometown: "Hà Nội",
  bio: "Người sáng lập dòng họ.",
  alive: false,
  avatar: "https://i.pravatar.cc/80?img=12",
  children: [
    {
      id: "c1",
      name: "Nguyễn Thị B",
      birth: "1968",
      gender: "Nữ",
      hometown: "Hà Nội",
      bio: "Giáo viên.",
      alive: true,
      avatar: "https://i.pravatar.cc/80?img=5",
      children: [
        { id: "c1-1", name: "Nguyễn C", birth: "1990", gender: "Nam", hometown: "Hà Nội", alive: true, bio: "", avatar: "https://i.pravatar.cc/80?img=15", children: [] },
        { id: "c1-2", name: "Nguyễn D", birth: "1992", gender: "Nam", hometown: "Hà Nội", alive: true, bio: "", avatar: "https://i.pravatar.cc/80?img=20", children: [] }
      ]
    },
    {
      id: "c2",
      name: "Nguyễn E",
      birth: "1970",
      gender: "Nam",
      hometown: "Bắc Ninh",
      bio: "",
      alive: true,
      avatar: "https://i.pravatar.cc/80?img=8",
      children: [
        { id: "c2-1", name: "Nguyễn F", birth: "1995", gender: "Nam", hometown: "Bắc Ninh", alive: true, bio: "", avatar: "https://i.pravatar.cc/80?img=3", children: [] }
      ]
    }
  ]
};

function loadTree() {
  const s = localStorage.getItem(LS_TREE_KEY);
  if (!s) {
    localStorage.setItem(LS_TREE_KEY, JSON.stringify(sampleData));
    return JSON.parse(JSON.stringify(sampleData));
  }
  return JSON.parse(s);
}
function saveTree(data) {
  localStorage.setItem(LS_TREE_KEY, JSON.stringify(data));
}

/* Utils */
function genId(prefix = "") {
  return prefix + Math.random().toString(36).slice(2, 9);
}
function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

/* Layout */
function layoutTree(root, nodeWidth = 160, nodeHeight = 100, hGap = 40, vGap = 90) {
  const positions = {};
  let cursor = 0;
  function annotateDepth(node, depth = 0) {
    node.depth = depth;
    (node.children || []).forEach(ch => annotateDepth(ch, depth + 1));
  }
  annotateDepth(root);
  function place(node) {
    if (!node.children || node.children.length === 0) {
      const x = cursor * (nodeWidth + hGap);
      const y = node.depth * (nodeHeight + vGap);
      positions[node.id] = { x, y };
      cursor++;
    } else {
      node.children.forEach(place);
      const first = node.children[0];
      const last = node.children[node.children.length - 1];
      const x = (positions[first.id].x + positions[last.id].x) / 2;
      const y = node.depth * (nodeHeight + vGap);
      positions[node.id] = { x, y };
    }
  }
  place(root);
  return { positions, nodeWidth, nodeHeight };
}

function NodeBox({ node, pos, selected, onSelect }) {
  return (
    <g transform={`translate(${pos.x},${pos.y})`} onClick={(e) => { e.stopPropagation(); onSelect(node); }}>
      <rect width={150} height={90} rx={10} fill={selected ? "#fff5cc" : "white"} stroke="#ccc" />
      <image href={node.avatar || "https://i.pravatar.cc/80"} x={8} y={8} width={56} height={56} />
      <text x={70} y={28} style={{ fontWeight: 700 }}>{node.name}</text>
      <text x={70} y={48} fill="gray">{node.birth}{!node.alive && node.death ? ` — ${node.death}` : ""}</text>
    </g>
  );
}

export default function FamilyTreeApp({ user, onLogout }) {
  const [data, setData] = useState(loadTree);
  const [selected, setSelected] = useState(null);
  const [editData, setEditData] = useState(null); // popup form data
  const layout = useMemo(() => layoutTree(clone(data)), [data]);
  const [view, setView] = useState({ tx: 30, ty: 30, scale: 1 });
  const drag = useRef(null);
  useEffect(() => { saveTree(data); }, [data]);

  function flatten(n, out = []) { out.push(n); (n.children || []).forEach(c => flatten(c, out)); return out; }
  const nodes = flatten(data);

  const links = [];
  (function collect(n) {
    (n.children || []).forEach(ch => { links.push([n.id, ch.id]); collect(ch); });
  })(data);

  function onMouseDown(e) { drag.current = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty }; }
  function onMouseMove(e) { if (!drag.current) return; setView(v => ({ ...v, tx: drag.current.tx + (e.clientX - drag.current.x), ty: drag.current.ty + (e.clientY - drag.current.y) })); }
  function onMouseUp() { drag.current = null; }
  function onWheel(e) { e.preventDefault(); const factor = e.deltaY < 0 ? 1.1 : 0.9; setView(v => ({ ...v, scale: Math.min(2.5, Math.max(0.4, v.scale * factor)) })); }

  function findParent(root, childId) {
    if (!root) return null;
    for (const ch of root.children || []) {
      if (ch.id === childId) return root;
      const r = findParent(ch, childId);
      if (r) return r;
    }
    return null;
  }
  function findById(root, id) {
    if (root.id === id) return root;
    for (const ch of root.children || []) {
      const r = findById(ch, id);
      if (r) return r;
    }
    return null;
  }

  function addPerson(type, baseNode) {
    const newNode = { id: genId("p_"), name: "", birth: "", gender: "Nam", hometown: "", bio: "", alive: true, avatar: "", children: [] };
    setEditData({ mode: "add", type, baseNode, node: newNode });
  }

  function editPerson(node) {
    setEditData({ mode: "edit", node: clone(node) });
  }

  function saveEdit() {
    const newData = clone(data);
    const node = editData.node;

    if (editData.mode === "add") {
      const baseNode = findById(newData, editData.baseNode.id);
      if (editData.type === "child") {
        baseNode.children.push(node);
      } else if (editData.type === "sibling") {
        const parent = findParent(newData, baseNode.id);
        if (!parent) return;
        const idx = parent.children.findIndex(c => c.id === baseNode.id);
        parent.children.splice(idx + 1, 0, node);
      } else if (editData.type === "parent") {
        const parent = findParent(newData, baseNode.id);
        if (!parent) {
          const oldRoot = clone(newData);
          Object.assign(newData, node);
          newData.children = [oldRoot];
        } else {
          const idx = parent.children.findIndex(c => c.id === baseNode.id);
          parent.children[idx] = node;
          node.children = [baseNode];
        }
      }
    } else if (editData.mode === "edit") {
      const target = findById(newData, node.id);
      Object.assign(target, node);
    }

    setData(newData);
    setSelected(findById(newData, node.id));
    setEditData(null);
  }

  function deletePerson(node) {
    if (!window.confirm("Xác nhận xóa thành viên này và toàn bộ con cháu?")) return;
    if (node.id === data.id) {
      if (!window.confirm("Xóa gốc, đặt lại cây mẫu?")) return;
      setData(clone(sampleData));
      setSelected(null);
      return;
    }
    const newData = clone(data);
    const parent = findParent(newData, node.id);
    parent.children = parent.children.filter(c => c.id !== node.id);
    setData(newData);
    setSelected(null);
  }

  function exportJSON() {
    const s = JSON.stringify(data, null, 2);
    const blob = new Blob([s], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "giapha.json"; a.click();
    URL.revokeObjectURL(url);
  }

  function importJSON(evt) {
    const f = evt.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(reader.result);
        setData(json);
        alert("Import thành công.");
      } catch {
        alert("File không hợp lệ.");
      }
    };
    reader.readAsText(f);
  }

  return (
    <div className="gp-root">
      <header className="gp-header">
        <div>
          <strong>Ứng dụng Gia phả</strong>
          <div className="small">Người dùng: {user?.fullname || user?.username}</div>
        </div>
        <div className="gp-actions">
          <button onClick={() => { if (window.confirm("Đặt lại cây mẫu?")) setData(clone(sampleData)); }}>Đặt lại</button>
          <button onClick={exportJSON}>Xuất JSON</button>
          <label className="import-btn">Nhập JSON<input type="file" accept="application/json" onChange={importJSON} /></label>
          <button onClick={onLogout}>Đăng xuất</button>
        </div>
      </header>

      <div className="gp-main" onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onWheel={onWheel} onClick={() => setSelected(null)}>
        <svg width="100%" height="100%">
          <g transform={`translate(${view.tx},${view.ty}) scale(${view.scale})`}>
            {links.map(([a, b], i) => {
              const pa = layout.positions[a], pb = layout.positions[b];
              if (!pa || !pb) return null;
              const x1 = pa.x + layout.nodeWidth / 2, y1 = pa.y + layout.nodeHeight;
              const x2 = pb.x + layout.nodeWidth / 2, y2 = pb.y;
              const mid = (y1 + y2) / 2;
              return <path key={i} d={`M${x1},${y1} C${x1},${mid} ${x2},${mid} ${x2},${y2}`} fill="none" stroke="#9ca3af" />;
            })}
            {nodes.map(n => <NodeBox key={n.id} node={n} pos={layout.positions[n.id]} selected={selected?.id === n.id} onSelect={setSelected} />)}
          </g>
        </svg>
      </div>

      <aside className="gp-panel">
        <h3>Thông tin</h3>
        {selected ? (
          <>
            <img src={selected.avatar || "https://i.pravatar.cc/80"} alt="" />
            <div><strong>{selected.name}</strong></div>
            <div>Giới tính: {selected.gender || "-"}</div>
            <div>Sinh: {selected.birth || "-"}</div>
            <div>Quê quán: {selected.hometown || "-"}</div>
            <div>Tiểu sử: {selected.bio || "-"}</div>
            <div>Tình trạng: {selected.alive ? "Còn sống" : "Đã mất"}</div>

            <div className="panel-actions">
              <button onClick={() => editPerson(selected)}>Sửa</button>
              <button onClick={() => deletePerson(selected)}>Xóa</button>
              <button onClick={() => addPerson("parent", selected)}>Thêm bố/mẹ</button>
              <button onClick={() => addPerson("child", selected)}>Thêm con</button>
              <button onClick={() => addPerson("sibling", selected)}>Thêm anh/chị em</button>
            </div>
          </>
        ) : (
          <div>Chọn một thành viên trên cây để xem chi tiết.</div>
        )}
      </aside>

      <footer className="gp-footer">Kéo để di chuyển, cuộn để zoom. Dữ liệu lưu cục bộ.</footer>

      {editData && (
        <div className="popup">
          <div className="popup-content">
            <h3>{editData.mode === "add" ? "Thêm thành viên" : "Sửa thông tin"}</h3>
            <label>Họ tên:<input value={editData.node.name} onChange={e => setEditData({ ...editData, node: { ...editData.node, name: e.target.value } })} /></label>
            <label>Năm sinh:<input value={editData.node.birth} onChange={e => setEditData({ ...editData, node: { ...editData.node, birth: e.target.value } })} /></label>
            <label>Giới tính:
              <select value={editData.node.gender} onChange={e => setEditData({ ...editData, node: { ...editData.node, gender: e.target.value } })}>
                <option>Nam</option>
                <option>Nữ</option>
              </select>
            </label>
            <label>Quê quán:<input value={editData.node.hometown} onChange={e => setEditData({ ...editData, node: { ...editData.node, hometown: e.target.value } })} /></label>
            <label>Tiểu sử:<textarea value={editData.node.bio} onChange={e => setEditData({ ...editData, node: { ...editData.node, bio: e.target.value } })}></textarea></label>
            <label><input type="checkbox" checked={editData.node.alive} onChange={e => setEditData({ ...editData, node: { ...editData.node, alive: e.target.checked } })} /> Còn sống</label>
            <label>Ảnh đại diện (URL):<input value={editData.node.avatar} onChange={e => setEditData({ ...editData, node: { ...editData.node, avatar: e.target.value } })} /></label>
            <div className="popup-actions">
              <button onClick={saveEdit}>Lưu</button>
              <button onClick={() => setEditData(null)}>Hủy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
