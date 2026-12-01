import { useCallback, useRef, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useBulkSelect } from '@redhat-cloud-services/tabletools';
import useTableToolsForDeprecatedTable from '@redhat-cloud-services/tabletools/dist/components/DeprecatedTable/hooks/useTableToolsForDeprecatedTable';
import { setDisabledSelection } from 'Store/Actions/SystemActions';

const useSystemsBulkSelect = ({
  fetchSystemsBatched,
  onSelect,
  resultCache,
  setIsSystemsDataLoading,
  selected,
  ...bulkSelectOptions
}) => {
  const dispatch = useDispatch();
  const itemCache = useRef();
  const itemIdsOnPage = useMemo(
    () => resultCache?.data?.map(({ id }) => id),
    [resultCache],
  );

  const itemIdsInTable = useCallback(async () => {
    itemCache.current = undefined;
    setIsSystemsDataLoading?.(true);
    dispatch(setDisabledSelection(true));

    const results = await fetchSystemsBatched();
    const items = results?.data;
    itemCache.current = items;

    setIsSystemsDataLoading?.(false);

    return items.map(({ id }) => id);
  }, [fetchSystemsBatched, dispatch, setIsSystemsDataLoading]);

  const onSelectCallback = useCallback(
    (selectedIds) => {
      const cacheMap = new Map(
        itemCache.current?.map((item) => [item.id, item]) ?? [],
      );

      const resultMap = new Map(
        resultCache?.data?.map(({ id, ...rest }) => [id, rest]) ?? [],
      );

      const selectedItems = selectedIds.map((id) => {
        const cached = cacheMap.get(id);
        if (cached) {
          return cached;
        }

        return {
          id,
          ...resultMap.get(id),
        };
      });

      // Ensures rows are marked as selected in the inventory table
      dispatch({
        type: 'SELECT_ENTITIES',
        payload: {
          selected: selectedIds,
        },
      });

      itemCache.current = selectedItems;
      dispatch(setDisabledSelection(false));

      if (typeof onSelect === 'function') {
        onSelect?.(selectedItems);
      }
    },
    [dispatch, onSelect, resultCache, itemCache],
  );

  const bulkSelect = useBulkSelect({
    selected,
    ...(onSelect ? { onSelect: onSelectCallback } : {}),
    itemIdsInTable,
    itemIdsOnPage,
    ...bulkSelectOptions,
  });

  const { enableBulkSelect, isItemSelected } = bulkSelect;
  const { tableProps: adaptedTableProps, toolbarProps: adaptedToolbarProps } =
    useTableToolsForDeprecatedTable({ bulkSelect });

  const markEntitySelected = useCallback(
    (entity) => ({
      ...entity,
      selected: isItemSelected(entity.item.itemId),
    }),
    [isItemSelected],
  );

  return {
    ...bulkSelect,
    ...(enableBulkSelect
      ? {
          tableProps: {
            onSelect: adaptedTableProps.onSelect,
            canSelectAll: adaptedTableProps.canSelectAll,
          },
          toolbarProps: {
            bulkSelect: adaptedToolbarProps.bulkSelect,
          },
        }
      : {}),
    selectedItemCache: itemCache.current || [],
    markEntitySelected,
  };
};

export default useSystemsBulkSelect;
