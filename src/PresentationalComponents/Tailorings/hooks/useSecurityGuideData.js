import useSecurityGuideRuleTree from 'Utilities/hooks/api/useSecurityGuideRuleTree';
import useSecurityGuide from 'Utilities/hooks/api/useSecurityGuide';
import useValueDefinitions from 'Utilities/hooks/api/useValueDefinitions';
import useRules from 'Utilities/hooks/api/useRules';

const useSecurityGuideData = ({
  securityGuideId,
  skipRuleTree,
  skipValueDefinitions,
  skipRules,
  groupFilter,
  tableState: { tableState: { tableView } = {} } = {},
}) => {
  const {
    data: securityGuide,
    loading: securityGuideLoading,
    error: securityGuideError,
  } = useSecurityGuide({
    params: { securityGuideId },
  });

  const {
    data: { data: ruleTree } = {},
    loading: ruleTreeLoading,
    error: ruleTreeError,
  } = useSecurityGuideRuleTree({
    params: {
      securityGuideId,
    },
    skip: skipRuleTree,
  });

  const {
    data: rules,
    loading: rulesLoading,
    error: rulesError,
    fetchAllIds,
    exporter,
  } = useRules({
    params: {
      securityGuideId,
      ...(groupFilter && { filters: groupFilter }),
    },
    skip: skipRules,
    batched: tableView === 'tree',
    useTableState: true,
    useQueryOptions: {
      extraParams: {
        itemIdsInTable: { idsOnly: true },
      },
    },
  });

  const {
    loading: valueDefinitionsLoading,
    data: valueDefinitions,
    error: valueDefinitionsError,
  } = useValueDefinitions({
    params: {
      securityGuideId,
    },
    skip: skipValueDefinitions,
    batched: true,
  });

  return {
    rulesLoading,
    ruleTreeLoading,
    loading:
      rulesLoading ||
      ruleTreeLoading ||
      valueDefinitionsLoading ||
      securityGuideLoading,
    error:
      rulesError ||
      ruleTreeError ||
      valueDefinitionsError ||
      securityGuideError,
    data: {
      ...(securityGuideId ? { securityGuide } : {}),
      ...(!skipValueDefinitions ? { valueDefinitions } : {}),
      ...(!skipRuleTree ? { ruleTree } : {}),
      ...(!skipRules ? { rules } : {}),
    },
    fetchAllIds,
    exporter,
  };
};

export default useSecurityGuideData;
