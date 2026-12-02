import partyMasterApi from "../services/PartyMasterService";
import ItemGroupMasterApi from "../services/ItemGroupMasterService";
import ItemSubGroupMasterApi from "../services/ItemSubGroupService";
import StyleMasterApi from "../services/StyleItemMasterService";
import SizeMasterApi from "../services/StyleItemMasterService";
import TaxTemplateApi from "../services/TaxTemplateServices";
import PaytermMasterApi from "../services/payTermMasterService";
import bankMasterApi from "../services/BankMasterService";
import StyleItemMasterApi from "../services/StyleItemMasterService";
import HsnMasterApi from "../services/HsnMasterServices";
import TermsandCondtionsApi from "../uniformService/TermsAndContionService";
import store from "../store";

export const invalidateProformaModule = () => {
  store.dispatch(partyMasterApi.util.invalidateTags(["Party"]));
  store.dispatch(TaxTemplateApi.util.invalidateTags(["TaxTemplate"]));
  store.dispatch(PaytermMasterApi.util.invalidateTags(["PaytermMaster"]));
  store.dispatch(bankMasterApi.util.invalidateTags(["bank"]));
  store.dispatch(ItemGroupMasterApi.util.invalidateTags(["ItemGroupMaster"]));
  store.dispatch(
    ItemSubGroupMasterApi.util.invalidateTags(["ItemSubGroupMaster"]),
  );
  store.dispatch(StyleItemMasterApi.util.invalidateTags(["StyleItemMaster"]));
  store.dispatch(HsnMasterApi.util.invalidateTags(["HsnMaster"]));
  store.dispatch(StyleMasterApi.util.invalidateTags(["StyleMaster"]));
  store.dispatch(SizeMasterApi.util.invalidateTags(["SizeMaster"]));
  store.dispatch(
    TermsandCondtionsApi.util.invalidateTags(["TermsandCondtions"]),
  );
};
