import React, { useState } from 'react';
import { useTable, useFilters, useSortBy } from 'react-table';
import "./tablecomponent.css"

const ReactTableComponent = ({ data }) => {
    const columns = React.useMemo(
        () => [
            {
                Header: 'Shovel ID',
                accessor: 'shovel_id',
            },
            {
                Header: 'Dumper ID',
                accessor: 'dumper_id',
            },
            {
                Header: 'Shovel Operator ID',
                accessor: 'shovel_operator_id',
            },
            {
                Header: 'Dumper Operator ID',
                accessor: 'dumper_operator_id',
            },
            {
                Header: 'Shovel Counts',
                accessor: 'cycle_count',
            },
            {
                Header: 'Weight Loaded',
                accessor: 'load_added',
            },
            {
                Header: 'Cycle Times',
                accessor: 'cycle_times',
            },          
            {
                Header: 'Timestamp',
                accessor: 'time_stamp',
            },
            {
                Header: 'GPS Coordinate Y',
                accessor: 'gps_coordinate_y',
                disableSortBy: true, // Prevent sorting for this column
            },
            {
                Header: 'GPS Coordinate X',
                accessor: 'gps_coordinate_x',
                disableSortBy: true, // Prevent sorting for this column
            },
            { Header: 'Load Type',
            accessor: 'payload_type',
            disableSortBy: true,}
        ],
        []
    );

    const [shovelFilterInput, setShovelFilterInput] = useState("");

    const handleShovelFilterChange = e => {
        const value = e.target.value || undefined;
        setFilter("shovel_id", value); 
        setShovelFilterInput(value);
    };

    const {
        getTableProps,
        getTableBodyProps,
        headerGroups,
        rows,
        prepareRow,
        setFilter
    } = useTable(
        {
            columns,
            data
        },
        useFilters,
        useSortBy // This plugin Hook will help to sort our table columns
    );

    return (
        <div className="react-table-container"> {/* Add a container div for styling */}
      <input
        value={shovelFilterInput}
        onChange={handleShovelFilterChange}
        placeholder={'Search Shovel ID'}
        className="filter-input" // Apply styles to the input
      />
      <table {...getTableProps()} className="react-table">
        <thead>
          {headerGroups.map((headerGroup) => (
            <tr {...headerGroup.getHeaderGroupProps()}>
              {headerGroup.headers.map((column) => (
                <th {...column.getHeaderProps(column.getSortByToggleProps())}>
                  {column.render('Header')}
                  <span>
                    {column.isSorted ? (column.isSortedDesc ? ' 🔽' : ' 🔼') : ''}
                  </span>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody {...getTableBodyProps()}>
          {rows.map((row) => {
            prepareRow(row);
            return (
              <tr {...row.getRowProps()}>
                {row.cells.map((cell) => (
                  <td {...cell.getCellProps()}>{cell.render('Cell')}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    );
};

export default ReactTableComponent;
