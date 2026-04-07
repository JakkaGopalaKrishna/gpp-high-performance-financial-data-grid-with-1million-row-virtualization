import { useState, useEffect, useRef, useCallback } from 'react';
import './Grid.css';

const ROW_HEIGHT = 30;
const CONTAINER_HEIGHT = 600;
const BUFFER = 10;

const columns = [
  { key: 'id', label: 'ID', pinned: true },
  { key: 'date', label: 'Date', pinned: true },
  { key: 'merchant', label: 'Merchant' },
  { key: 'category', label: 'Category' },
  { key: 'amount', label: 'Amount' },
  { key: 'status', label: 'Status' },
  { key: 'description', label: 'Description' }
];

function Grid({ data, setData }) {
  const [scrollTop, setScrollTop] = useState(0);
  const [sortKey, setSortKey] = useState(null);
  const [sortOrder, setSortOrder] = useState('asc');
  const [filterMerchant, setFilterMerchant] = useState('');
  const [debouncedFilterMerchant, setDebouncedFilterMerchant] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [editingCell, setEditingCell] = useState(null);
  const [pinnedColumns, setPinnedColumns] = useState(new Set(['id', 'date']));

  const scrollRef = useRef();

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilterMerchant(debouncedFilterMerchant);
    }, 300);
    return () => clearTimeout(timer);
  }, [debouncedFilterMerchant]);

  const filteredData = data.filter(item => 
    item.merchant.toLowerCase().includes(filterMerchant.toLowerCase()) &&
    (filterStatus === '' || item.status === filterStatus)
  );

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortKey) return 0;
    const aVal = a[sortKey];
    const bVal = b[sortKey];
    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const totalRows = sortedData.length;
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const endIndex = Math.min(totalRows - 1, startIndex + Math.ceil(CONTAINER_HEIGHT / ROW_HEIGHT) + BUFFER * 2);
  const visibleData = sortedData.slice(startIndex, endIndex + 1);

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const handleRowClick = (e, row) => {
    if (e.ctrlKey || e.metaKey) {
      setSelectedRows(prev => {
        const newSet = new Set(prev);
        if (newSet.has(row.id)) {
          newSet.delete(row.id);
        } else {
          newSet.add(row.id);
        }
        return newSet;
      });
    } else {
      setSelectedRows(new Set([row.id]));
    }
  };

  const handleCellDoubleClick = (row, colKey) => {
    setEditingCell({ id: row.id, colKey });
  };

  const handleCellEdit = (value) => {
    if (editingCell) {
      setData(prev => prev.map(item => 
        item.id === editingCell.id ? { ...item, [editingCell.colKey]: value } : item
      ));
      setEditingCell(null);
    }
  };

  const togglePin = (key) => {
    setPinnedColumns(prev => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  return (
    <div className="grid-container">
      <div className="filters">
        <input
          data-test-id="filter-merchant"
          type="text"
          placeholder="Filter by merchant"
          value={debouncedFilterMerchant}
          onChange={(e) => setDebouncedFilterMerchant(e.target.value)}
        />
        <div data-test-id="filter-count">Showing {totalRows} of {data.length} rows</div>
        <button data-test-id="quick-filter-Completed" onClick={() => setFilterStatus('Completed')}>Completed</button>
        <button data-test-id="quick-filter-Pending" onClick={() => setFilterStatus('Pending')}>Pending</button>
        <button onClick={() => setFilterStatus('')}>All</button>
      </div>
      <div
        data-test-id="grid-scroll-container"
        className="grid-scroll"
        ref={scrollRef}
        onScroll={handleScroll}
        style={{ height: CONTAINER_HEIGHT }}
      >
        <table
          data-test-id="grid-row-window"
          className="grid-table"
        >
          <thead className="headers">
            <tr>
              {columns.map(col => (
                <th
                  key={col.key}
                  className={`header ${pinnedColumns.has(col.key) ? 'pinned-column' : ''}`}
                  data-test-id={`header-${col.key}`}
                  onClick={() => handleSort(col.key)}
                >
                  {col.label}
                  <button data-test-id={`pin-column-${col.key}`} onClick={(e) => { e.stopPropagation(); togglePin(col.key); }}>
                    {pinnedColumns.has(col.key) ? 'Unpin' : 'Pin'}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleData.map((row, idx) => (
              <tr
                key={row.id}
                data-test-id={`virtual-row-${row.id}`}
                className={`row ${selectedRows.has(row.id) ? 'selected' : ''}`}
                onClick={(e) => handleRowClick(e, row)}
              >
                {columns.map(col => (
                  <td
                    key={col.key}
                    className={`cell ${pinnedColumns.has(col.key) ? 'pinned-column' : ''}`}
                    data-test-id={`cell-${idx}-${col.key}`}
                    onDoubleClick={() => handleCellDoubleClick(row, col.key)}
                  >
                    {editingCell && editingCell.id === row.id && editingCell.colKey === col.key ? (
                      <input
                        defaultValue={row[col.key]}
                        onBlur={(e) => handleCellEdit(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleCellEdit(e.target.value); }}
                        autoFocus
                      />
                    ) : (
                      row[col.key]
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Grid;