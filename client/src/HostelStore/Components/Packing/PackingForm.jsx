import { IoArrowBackCircleSharp } from "react-icons/io5";

import {
  CheckBox,
  CheckBoxNew,
  DateInputNew,
  DropdownInput,
  DropdownNew,
  ReusableInput,
  TextInput,
} from "../../../Inputs/index.js";
import {
  orderTypes,
  productionTypes,
  conversionTypes,
} from "../../../Utils/DropdownData.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import moment from "moment";
import {
  findFromList,
  formatCurrencyAmount,
  getCommonParams,
  ModeChip,
  renameFile,
} from "../../../Utils/helper.js";
import { toast } from "react-toastify";
import { FiCheck, FiEdit2, FiSave, FiSend } from "react-icons/fi";
import { HiOutlineRefresh } from "react-icons/hi";
import Swal from "sweetalert2";
import { TransactionLayout } from "../../../Basic/components/Reuseable/index.js";
import {
  dropDownListObject,
  dropDownListObjectMultiple,
} from "../../../Utils/contructObject.js";
import useInvalidateTags from "../../../CustomHooks/useInvalidateTags.js";
import { PartyMaster } from "../index.js";
import { DropdownWithModal } from "../../../Inputs/Reuseable.js";
import Modal from "../../../UiComponents/Modal/index.js";
import { getImageUrlPath } from "../../../Constants/index.js";
import { Plus } from "lucide-react";
import {
  useAddOrderEntryMutation,
  useGetOrderEntryByIdQuery,
  useGetOrderEntryQuery,
  useGetRefListQuery,
  useUpdateOrderEntryMutation,
} from "../../../redux/uniformService/OrderEntryService.js";
import { QRCodeCanvas } from "qrcode.react";
import CommonFormFooter from "../../../Basic/components/Reuseable/CommonFormFooter.jsx";
import { PDFViewer } from "@react-pdf/renderer";
import OrderEntryPrintFormat from "./OrderEntryPrintFormat.jsx";
import { FiFileText, FiPrinter, FiEye } from "react-icons/fi";
import PackingItems from "./PackingItems.jsx";
import { padRows } from "./OrderItemsUtils.js";
import { useGetStyleItemMasterQuery } from "../../../redux/services/StyleItemMasterService.js";
import { useGetStyleMasterQuery } from "../../../redux/services/StyleMasterService.js";
import { useGetSizeMasterQuery } from "../../../redux/services/SizemasterService.js";
import ReusableFormFooter from "../../../Basic/components/Reuseable/ReuseableFormFooter.jsx";
import { MdKeyboardDoubleArrowLeft } from "react-icons/md";
import { useAddApprovalStausMutation } from "../../../redux/uniformService/PoServices.js";
import { useGetUomQuery } from "../../../redux/services/UomMasterService.js";
import { useGetGsmMasterQuery } from "../../../redux/services/GsmMasterService.js";
import ProformaInvoiceApi, {
  useGetPIListQuery,
  useLazyGetProformaInvoiceByIdQuery,
} from "../../../redux/uniformService/ProformaInvoiceService.js";
import { useGetItemGroupMasterQuery } from "../../../redux/services/ItemGroupMasterService.js";
import { useGetSizeTemplateQuery } from "../../../redux/services/SizeTemplateMaster.js";
import { useGetHsnMasterQuery } from "../../../redux/services/HsnMasterServices.js";
import { useDispatch } from "react-redux";
import JobCardApi, {
  useGetJobCardByIdQuery,
} from "../../../redux/uniformService/JobCardService.js";
import { useGetItemSubGroupMasterQuery } from "../../../redux/services/ItemSubGroupService.js";
import PoSummary from "../PurchaseOrder/PoSummary.js";
import { calculateTaxWithHSNBreakupAndInsertIntoPoItems } from "../../../Utils/taxSummary.js";
import { useGetTaxTemplateQuery } from "../../../redux/services/TaxTemplateServices.js";
import { useGetPartyByIdQuery } from "../../../redux/services/PartyMasterService.js";
import { useGetPaytermMasterQuery } from "../../../redux/services/payTermMasterService.js";
import { useGetbankQuery } from "../../../redux/services/BankMasterService.js";
import { useGetCurrenciesQuery } from "../../../redux/services/CurrencyMasterService.js";
import {
  PayTermMaster,
  BankMaster,
  CurrencyMaster,
  LocationMaster,
} from "../../../Basic/components/index.js";
import { useGetTermsandCondtionsQuery } from "../../../redux/uniformService/TermsAndContionService.js";
import {
  useAddSalesOrderMutation,
  useGetSalesOrderByIdQuery,
  useUpdateSalesOrderMutation,
} from "../../../redux/uniformService/SalesOrderService.js";
import {
  useAddPackingMutation,
  useGetPackingByIdQuery,
  useUpdatePackingMutation,
} from "../../../redux/uniformService/PackingService.js";
import ReusableFormFooterNew from "../../../Basic/components/Reuseable/ReuseableFormFooterNew.jsx";
import { useGetLocationMasterQuery } from "../../../redux/services/LocationMasterService.js";

const PackingForm = ({
  onClose,
  id,
  setId,
  readOnly,
  setReadOnly,
  customerList,
  termsData,
  branchList,
  canApprove,
  userData,
  branchData,
  hasPermission,
  cityList,
}) => {
  const today = new Date();
  const [docDate, setDocDate] = useState(
    moment.utc(today).format("YYYY-MM-DD"),
  );
  const [customerId, setCustomerId] = useState("");
  const [remarks, setRemarks] = useState("");
  const [requirements, setRequirements] = useState("");
  const [orderType, setOrderType] = useState("GENERAL");
  const [productionType, setProductionType] = useState("SAMPLE");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [jobType, setJobType] = useState("Internal");
  const [docId, setDocId] = useState("");
  const [searchDocId, setSearchDocId] = useState("");
  const [searchDocDate, setSearchDocDate] = useState("");
  const [summary, setSummary] = useState(false);
  const [attachmentModal, setAttachmentModal] = useState(false);
  const [selectedAttachmentIndex, setSelectedAttachmentIndex] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [orderQty, setOrderQty] = useState("");
  const [termsAndCondition, setTermsAndCondition] = useState("");
  const [termsId, setTermsId] = useState("");
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");
  const [orderItems, setOrderItems] = useState([]);
  const [approvalModal, setApprovalModal] = useState(false);
  const [actionType, setActionType] = useState("");
  const [approvalRemarks, setApprovalRemarks] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [proFormaId, setProFormaId] = useState("");
  const [refNo, setRefNo] = useState("");
  const [isRepeatedPI, setIsRepeatedPI] = useState(false);
  const [validDays, setValidDays] = useState("");
  const [taxTemplateId, setTaxTemplateId] = useState("");
  const [discountType, setDiscountType] = useState("Percentage");
  const [discountValue, setDiscountValue] = useState(0);
  const [conversionType, setConversionType] = useState("DOZEN");
  const [payTermId, setPayTermId] = useState("");
  const [bankId, setBankId] = useState("");
  const [currencyId, setCurrencyId] = useState("");
  const [weightInKg, setWeightInKg] = useState("");
  const [carriageCharge, setCarriageCharge] = useState("");
  const [loadingId, setLoadingId] = useState("");
  const [deliveryId, setDeliveryId] = useState("");
  const [carriageTax, setCarriageTax] = useState("");
  const [carriageFinalAmt, setCarriageFinalAmt] = useState("");
  const [locationId, setLocationId] = useState("");

  const [orderId, setOrderId] = useState("");
  const [jobCardId, setJobCardId] = useState("");
  const [actualQty, setActualQty] = useState("");
  const [completedQty, setCompletedQty] = useState("");
  const [pendingQty, setPendingQty] = useState("");
  const [alreadyPackedQty, setAlreadyPackedQty] = useState("");
  // const [isJobCard,setIsJobCard] = useState("")
  const [storeId, setStoreId] = useState("");
  const dispatch = useDispatch();
  const qrRef = useRef(null);
  const customerRef = useRef(null);
  const childRecord = useRef(0);
  const requirementRef = useRef(null);

  const [dispatchInvalidate] = useInvalidateTags();
  const { userId, finYearId, branchId, companyId } = getCommonParams();
  const params = {
    branchId,
    companyId,
    finYearId,
  };
  const { data: locationData } = useGetLocationMasterQuery({
    params: { branchId },
  });
  const storeOptions = locationData
    ? locationData.data.filter(
        (item) => parseInt(item.locationId) === parseInt(locationId),
      )
    : [];
  const { data: currencyList } = useGetCurrenciesQuery({ params });

  const {
    data: singleData,
    status: queryStatus,
    isFetching: isSingleFetching,
    isLoading: isSingleLoading,
  } = useGetPackingByIdQuery(id, { params, skip: !id });

  const {
    data: orderData,
    isFetching,
    isLoading,
  } = useGetOrderEntryQuery({
    params: { branchId, isTakeOnlyFinshedJobCards: true },
  });
  const {
    data: singleorderData,
    isFetching: isSingleorderFetching,
    isLoading: isSingleorderLoading,
  } = useGetOrderEntryByIdQuery(orderId, { params, skip: !orderId || id });

  const {
    data: singlejobCardData,
    isFetching: isSinglejobCardFetching,
    isLoading: isSinglejobCardLoading,
  } = useGetJobCardByIdQuery(jobCardId, { params, skip: !jobCardId || id });

  console.log(orderItems, "orderItems");

  const { data: styleItemList } = useGetStyleItemMasterQuery({
    params: { ...params },
  });
  const { data: styleList } = useGetStyleMasterQuery({ params: { ...params } });
  const { data: uomList } = useGetUomQuery({ params });
  const { data: sizeList } = useGetSizeMasterQuery({ params });
  const { data: gsmList } = useGetGsmMasterQuery({ params });
  const { data: PIList } = useGetPIListQuery({
    params: { companyId, branchId },
  });
  const { data: itemGroupList } = useGetItemGroupMasterQuery({ params });
  const { data: sizeTemplateList } = useGetSizeTemplateQuery({
    params: { companyId },
  });
  const { data: hsnList } = useGetHsnMasterQuery({ params });
  const { data: taxTypeList } = useGetTaxTemplateQuery({
    params: { companyId },
  });
  const { data: supplierData } = useGetPartyByIdQuery(customerId, {
    skip: !customerId,
  });

  const isCustomerExport = supplierData?.data?.isCustomerExport;
  const isCurrencySymbol = currencyList?.data?.find(
    (item) => item?.id === currencyId,
  )?.symbol;
  const currencyCode = currencyList?.data?.find(
    (item) => item?.id === currencyId,
  )?.code;

  const { data: refList } = useGetRefListQuery({
    params: { branchId, isRefDistinct: "true" },
  });
  const { data: itemSubGroupList } = useGetItemSubGroupMasterQuery({
    params,
  });
  const [addData] = useAddPackingMutation();
  const [updateData] = useUpdatePackingMutation();
  const [addApprovalStatus] = useAddApprovalStausMutation();
  const [getPIById] = useLazyGetProformaInvoiceByIdQuery();

  const status = singleData?.data?.approvalStatus?.status;
  const isDisabled =
    (status === "APPROVED" || status === "PENDING") && !canApprove;

  const syncFormWithDb = useCallback(
    (data) => {
      setDocId(data?.docId ? data?.docId : "New");
      setDocDate(
        data?.docDate
          ? moment.utc(data.docDate).format("YYYY-MM-DD")
          : moment.utc(new Date()).format("YYYY-MM-DD"),
      );
      setOrderId(data?.orderId ? data?.orderId : "");
      setJobCardId(data?.jobCardId ? data?.jobCardId : "");
      setOrderItems(padRows(data?.PackingItems || []));
      setCustomerId(
        data?.OrderEntry?.customerId ? data?.OrderEntry?.customerId : "",
      );
      setStoreId(data?.storeId || "");
      setLocationId(data?.Store ? data.Store.locationId : branchId);

      childRecord.current = data?.childRecord ? data?.childRecord : 0;
    },
    [id],
  );

  useEffect(() => {
    if (id && singleData?.data) {
      syncFormWithDb(singleData.data);
    } else {
      syncFormWithDb(undefined);
    }
  }, [isSingleFetching, isSingleLoading, id, syncFormWithDb, singleData]);

  const syncFormWithDbForOrder = useCallback(
    (data) => {
      setCustomerId(data?.customerId ? data?.customerId : "");
      setPayTermId(data?.payTermId || "");
    },
    [id],
  );

  useEffect(() => {
    if (id) return;
    if (orderId && singleorderData?.data) {
      syncFormWithDbForOrder(singleorderData.data);
    }
  }, [
    isSingleorderFetching,
    isSingleorderLoading,
    orderId,
    syncFormWithDb,
    singleorderData,
  ]);

  const syncFormWithDbForJobCard = useCallback(
    (data) => {
      const orderItemsRaw =
        data?.OrderEntry?.orderItems?.filter(
          (i) => i.id === data?.orderItemId,
        ) || [];
      const mappedItems = orderItemsRaw.map((item) => ({
        ...item,
        styleBreakup: (item.OrderStyleBreakup || []).map((style) => ({
          ...style,
          sizeBreakup: (style.OrderSizeBreakup || []).map((size) => ({
            ...size,
            alreadyPackingQty: size?.PackingSizeBreakup?.reduce(
              (acc, size) => acc + size.packingQty,
              0,
            ),
          })),
        })),
      }));
      setOrderItems(padRows(mappedItems));
      const lastProcessRoute =
        data?.processRoute?.[data?.processRoute?.length - 1];
      setActualQty(lastProcessRoute?.actualQty);
      setCompletedQty(lastProcessRoute?.completedQty);
      setPendingQty(lastProcessRoute?.pendingQty);
      setAlreadyPackedQty(lastProcessRoute?.alreadyPackedQty);
    },
    [id],
  );

  useEffect(() => {
    if (id) return;
    if (jobCardId && singlejobCardData?.data) {
      syncFormWithDbForJobCard(singlejobCardData?.data);
    }
  }, [
    isSinglejobCardFetching,
    isSinglejobCardLoading,
    jobCardId,
    syncFormWithDb,
    singlejobCardData,
  ]);

  let data = {
    id,
    docDate,
    branchId,
    userId,
    orderType,
    productionType,
    jobType,
    customerId,
    remarks,
    finYearId,
    attachments: attachments?.filter((i) => i.filePath),
    orderQty,
    requirements,
    deliveryDate,
    termsAndCondition,
    termsId,
    docId,
    orderItems: orderItems?.filter((i) => i.styleItemId),
    proFormaId,
    refNo,
    isRepeatedPI,
    validDays,
    taxTemplateId,
    discountType,
    discountValue,
    conversionType,
    payTermId,
    bankId,
    currencyId,
    weightInKg,
    carriageCharge,
    deliveryId,
    loadingId,
    carriageTax,
    orderId,
    jobCardId,
    storeId: parseInt(storeId),
    locationId: parseInt(locationId),
  };

  const handleSubmitCustom = async (callback, data, text, nextProcess) => {
    try {
      const formData = new FormData();
      for (let key in data) {
        if (key == "attachments") {
          formData.append(
            key,
            JSON.stringify(
              data[key].map((i) => ({
                ...i,
                filePath:
                  i.filePath instanceof File ? i.filePath.name : i.filePath,
              })),
            ),
          );
          data[key].forEach((option) => {
            if (option?.filePath instanceof File) {
              formData.append("images", option.filePath);
            }
          });
        } else if (
          Array.isArray(data[key]) ||
          (typeof data[key] === "object" && data[key] !== null)
        ) {
          formData.append(key, JSON.stringify(data[key]));
        } else {
          formData.append(key, data[key]);
        }
      }
      let returnData;
      if (text === "Updated") {
        returnData = await callback({ id, body: formData }).unwrap();
      } else {
        returnData = await callback(formData).unwrap();
      }
      if (returnData.statusCode === 1) {
        toast.error(returnData.message);
      } else {
        Swal.fire({
          icon: "success",
          title: `${text || "Saved"} Successfully`,
          showConfirmButton: false,
          timer: 2000,
          didClose: () => {
            if (returnData.statusCode === 0) {
              if (nextProcess == "new") {
                setId(0);
                setDocId("New");
                syncFormWithDb(undefined);
                setTimeout(() => {
                  customerRef.current?.focus();
                }, 100);
              }
              if (nextProcess == "close") {
                onClose();
              }
            } else {
              toast.error(returnData?.message);
            }
          },
        });
        dispatchInvalidate();
        dispatch(ProformaInvoiceApi.util.invalidateTags(["proformaInvoice"]));
        dispatch(JobCardApi.util.invalidateTags(["jobCard"]));
      }
    } catch (error) {
      console.log("handle", error);
    }
  };

  const findDuplicates = (items) => {
    const seen = new Map();
    const duplicates = [];

    items.forEach((item, index) => {
      const styleSeen = new Map();
      (item.styleBreakup || []).forEach((style, styleIdx) => {
        if (!style.styleId) return;
        const key = `${style.styleId}`;
        if (styleSeen.has(key)) {
          duplicates.push({
            rowIdx: index,
            styleIdx: styleIdx,
            duplicateOf: styleSeen.get(key),
          });
        } else {
          styleSeen.set(key, styleIdx);
        }
      });
    });

    return duplicates;
  };
  useEffect(() => {
    const charge = parseFloat(carriageCharge) || 0;
    const tax = parseFloat(carriageTax) || 0;
    const finalAmt = charge + (charge * tax) / 100;
    setCarriageFinalAmt(finalAmt ? finalAmt.toFixed(2) : "");
  }, [carriageCharge, carriageTax]);

  const validateRows = (items) => {
    const errors = [];
    const seen = new Set();
    items.forEach((item, index) => {
      if (!item.styleItemId) {
        errors.push(`Row ${index + 1}: Style is required`);
      }
      if (!item.itemGroupId) {
        errors.push(`Row ${index + 1}: Item Group is required`);
      }
      if (!item.hsnId) {
        errors.push(`Row ${index + 1}: HSN is required`);
      }
      if (!item.uomId) {
        errors.push(`Row ${index + 1}: UOM is required`);
      }

      const key = `${item.styleItemId}_${item.uomId}_${item.itemGroupId}`;
      if (seen.has(key)) {
        errors.push(`Row ${index + 1}: Duplicate item found`);
      } else {
        seen.add(key);
      }
      if (item.styleBreakup?.length) {
        let sizeSum = 0;
        item.styleBreakup.forEach((style, styleIndex) => {
          if (!style.styleId) {
            errors.push(
              `Row ${index + 1}, Style Row ${styleIndex + 1}: Style is required`,
            );
          }

          if (style.sizeBreakup?.length) {
            const sizeSeen = new Set();
            style.sizeBreakup.forEach((size, sizeIndex) => {
              if (!size.sizeId) {
                errors.push(
                  `Row ${index + 1}, Style ${styleIndex + 1}, Size Row ${sizeIndex + 1}: Size is required`,
                );
              }

              const qty = Number(size.qty || 0);
              sizeSum += qty;

              if (qty <= 0) {
                errors.push(
                  `Row ${index + 1}, Style ${styleIndex + 1}, Size Row ${sizeIndex + 1}: Qty must be greater than 0`,
                );
              }

              if (size.sizeId) {
                if (sizeSeen.has(size.sizeId)) {
                  errors.push(
                    `Row ${index + 1}, Style ${styleIndex + 1}: Duplicate size found`,
                  );
                } else {
                  sizeSeen.add(size.sizeId);
                }
              }

              if (size.packingBreakup?.length) {
                size.packingBreakup.forEach((pb, pbIndex) => {
                  if (!pb.packingUomId) {
                    errors.push(
                      `Row ${index + 1}, Style ${styleIndex + 1}, Size Row ${sizeIndex + 1}, Packing Breakup ${pbIndex + 1}: Unit is required`,
                    );
                  }
                  if (!pb.noOfunits || Number(pb.noOfunits) <= 0) {
                    errors.push(
                      `Row ${index + 1}, Style ${styleIndex + 1}, Size Row ${sizeIndex + 1}, Packing Breakup ${pbIndex + 1}: No. of Units must be greater than 0`,
                    );
                  }
                  if (!pb.qty || Number(pb.qty) <= 0) {
                    errors.push(
                      `Row ${index + 1}, Style ${styleIndex + 1}, Size Row ${sizeIndex + 1}, Packing Breakup ${pbIndex + 1}: Qty per Unit must be greater than 0`,
                    );
                  }
                });
              }
            });
          } else {
            errors.push(
              `Row ${index + 1}, Style Row ${styleIndex + 1}: Size Breakup is required`,
            );
          }
        });
      } else {
        errors.push(
          `Row ${index + 1}: Style Breakup is required for Order Qty`,
        );
      }
      // if (isCustomerExport && !loadingId) {
      //   errors.push(`Loading Port is required`);
      // }

      // if (isCustomerExport && !deliveryId) {
      //   errors.push(`Delivery Port is required`);
      // }
    });

    return errors;
  };

  const validateData = (data) => {
    const items = data?.orderItems || [];
    const checks = [
      { condition: !data.orderId, title: "Order No is required!" },
      { condition: !data.jobCardId, title: "Job Card is required!" },
      { condition: !data.locationId, title: "Branch is required!" },
      { condition: !data.storeId, title: "Location is required!" },
    ];

    const failed = checks.find((c) => c.condition);
    if (failed) {
      Swal.fire({
        icon: "warning",
        title: failed.title,
        html: failed.html,
        timer: failed.html ? undefined : 1500,
        showConfirmButton: !!failed.html,
        confirmButtonText: "OK",
      });
      return false;
    }
    const rowErrors = validateRows(items);
    if (rowErrors.length > 0) {
      Swal.fire({
        icon: "warning",
        title: "Row Validation Error",
        html: `<div style="text-align:left">${rowErrors.join("<br/>")}</div>`,
      });
      return false;
    }

    // 🔹 Duplicate validation
    const duplicates = findDuplicates(items);
    if (duplicates.length > 0) {
      const message = duplicates
        .map(
          (d) =>
            `Row ${d.rowIdx + 1}, Style ${d.styleIdx + 1} is duplicate of Style ${d.duplicateOf + 1}`,
        )
        .join("<br/>");

      Swal.fire({
        icon: "warning",
        title: "Duplicate Items Found",
        html: `<div style="text-align:left">${message}</div>`,
      });
      return false;
    }

    return true;
  };

  const saveData = (nextProcess, options = {}) => {
    const submitApprovalFlag = !!options.submitApproval;
    if (!validateData(data)) {
      return;
    }
    if (id) {
      if (!window.confirm("Are you sure update the details ...?")) {
        return;
      }
    }
    if (nextProcess == "draft" && !id) {
      handleSubmitCustom(
        addData,
        (data = { ...data, draftSave: true }),
        "Added",
        nextProcess,
      );
    } else if (id && nextProcess == "draft") {
      handleSubmitCustom(
        updateData,
        { ...data, draftSave: true },
        "Updated",
        nextProcess,
      );
    } else if (id) {
      handleSubmitCustom(
        updateData,
        { ...data, ...(submitApprovalFlag ? { submitApproval: true } : {}) },
        "Updated",
        nextProcess,
      );
    } else {
      handleSubmitCustom(
        addData,
        { ...data, ...(submitApprovalFlag ? { submitApproval: true } : {}) },
        "Added",
        nextProcess,
      );
    }
  };

  const handleKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      saveData("close");
    }
  };

  useEffect(() => {
    customerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (attachments?.length >= 5) return;
    setAttachments((prev) => {
      let newArray = Array.from({ length: 5 - prev?.length }, () => {
        return { date: today, filePath: "", log: "", name: "" };
      });
      return [...prev, ...newArray];
    });
  }, [setAttachments, attachments]);

  function handleInputChange(value, index, field) {
    const newBlend = structuredClone(attachments);
    newBlend[index][field] = value;
    setAttachments(newBlend);
  }

  function openPreview(filePath) {
    window.open(
      filePath instanceof File
        ? URL.createObjectURL(filePath)
        : getImageUrlPath(filePath),
    );
  }

  function addNewComments() {
    setAttachments((prev) => [...prev, { log: "", date: today, filePath: "" }]);
  }

  function deleteRow(index) {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }

  const handleApprovalAction = (type) => {
    setActionType(type);
    setApprovalRemarks("");
    setApprovalModal(true);
  };

  const handleConfirmAction = async () => {
    if (actionType === "REJECT" && !approvalRemarks.trim()) {
      toast.warning("Remarks required for sending back!");
      return;
    }
    setActionLoading(true);
    try {
      const result = await addApprovalStatus({
        userId: userData?.id,
        remarks: approvalRemarks || null,
        actionType,
        referenceId: id,
        referencePage: "ORDER ENTRY",
        recordData: {},
      }).unwrap();

      if (result.statusCode === 0) {
        toast.success(
          result.message ||
            (actionType === "APPROVE"
              ? "Order Entry Approved!"
              : "Sent Back for Review!"),
        );
        setApprovalModal(false);
        // dispatchInvalidate();
        onClose();
      } else {
        toast.error(result.message || "Action failed");
        setApprovalModal(false);
      }
    } catch (err) {
      toast.error(err?.data?.message || "Something went wrong!");
      setApprovalModal(false);
    } finally {
      setActionLoading(false);
    }
  };

  // const fillWithDefaultRows = (items, total = 10) => {
  //     const EMPTY_ROW = {
  //         styleItemId: "",
  //         uomId: "",
  //         hsnId: "",
  //         orderQty: "",
  //         itemGroupId: "",
  //         type: "",
  //         sizeBreakup: [],
  //     };

  //     const filled = [...items];

  //     if (filled.length < total) {
  //         const remaining = total - filled.length;
  //         for (let i = 0; i < remaining; i++) {
  //             filled.push({ ...EMPTY_ROW });
  //         }
  //     }

  //     return filled;
  // };

  // useEffect(() => {
  //     if (!id) {
  //         setOrderItems(fillWithDefaultRows([]));
  //     }
  const fillWithDefaultRows = (items = []) => padRows(items);

  const isSupplierOutside = useMemo(() => {
    return supplierData?.data?.City?.state?.name !== "TAMILNADU";
  }, [supplierData]);

  const enrichedData = useMemo(() => {
    const filteredItems = orderItems
      .filter((i) => i.styleItemId)
      .map((i) => ({
        ...i,
        qty: i.orderQty,
      }));
    if (!filteredItems.length)
      return {
        items: [],
        gross: 0,
        taxable: 0,
        net: 0,
        slabBreakup: [],
        roundOff: 0,
      };

    return calculateTaxWithHSNBreakupAndInsertIntoPoItems(
      filteredItems,
      isSupplierOutside,
      discountType,
      discountValue,
      conversionType === "DOZEN" ? true : false,
    );
  }, [
    orderItems,
    isSupplierOutside,
    discountType,
    discountValue,
    conversionType,
  ]);
  const handleConversionChange = (newVal) => {
    setConversionType(newVal);
    setOrderItems((prev) =>
      prev.map((row) => {
        const qty = parseFloat(row.orderQty) || 0;
        const price = parseFloat(row.price) || 0;
        const dozen = qty / 12;
        let amount = "";

        if (newVal === "DOZEN") {
          amount = dozen > 0 && price > 0 ? (dozen * price).toFixed(2) : "";
        } else {
          amount = qty > 0 && price > 0 ? (qty * price).toFixed(2) : "";
        }

        return {
          ...row,
          dozen: dozen > 0 ? dozen.toFixed(2) : "",
          amount,
        };
      }),
    );
  };

  const jobcards = singleorderData?.data?.JobCard?.filter(
    (i) =>
      i.processRoute?.[i.processRoute?.length - 1]?.status == "COMPLETED" &&
      i?.isPackingComplted !== "Completed",
  );
  console.log(jobcards, "jobcardsjobcards");

  return (
    <>
      <Modal isOpen={summary} onClose={() => setSummary(false)} widthClass="">
        <PoSummary
          poItems={orderItems}
          totals={enrichedData}
          readOnly={readOnly || isDisabled || childRecord.current > 0}
          discountType={discountType}
          setDiscountType={setDiscountType}
          discountValue={discountValue}
          setDiscountValue={setDiscountValue}
          setSummary={setSummary}
          isCustomerExport={isCustomerExport}
        />
      </Modal>

      <Modal
        isOpen={approvalModal}
        onClose={() => setApprovalModal(false)}
        widthClass="w-[420px]"
      >
        <div className="space-y-4">
          <h2
            className={`text-base font-semibold ${
              actionType === "APPROVE" ? "text-green-700" : "text-blue-700"
            }`}
          >
            {actionType === "APPROVE"
              ? "✅ Approve Order Entry"
              : "↩️ Send Back for Review"}
          </h2>

          <div className="bg-gray-50 border border-gray-200 rounded-md px-3 py-2 text-xs space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Order Entry No</span>
              <span className="font-medium text-gray-800">{docId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Customer</span>
              <span className="font-medium text-gray-800">
                {findFromList(customerId, customerList?.data, "name")}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Current Approval</span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  status === "APPROVED"
                    ? "bg-green-100 text-green-700"
                    : status === "REJECTED"
                      ? "bg-red-100 text-red-700"
                      : status === "SUPERSEDED"
                        ? "bg-orange-100 text-orange-700" // ✅ NEW
                        : "bg-orange-100 text-orange-700"
                }`}
              >
                {status === "PENDING"
                  ? "Waiting For Approval"
                  : status === "SUPERSEDED"
                    ? "Re-approval Required" // ✅ NEW
                    : status}
              </span>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">
              Remarks{" "}
              {actionType === "REJECT" && (
                <span className="text-red-500">* required</span>
              )}
            </label>
            <textarea
              rows={3}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-300 resize-none"
              placeholder={
                actionType === "APPROVE"
                  ? "Optional remarks..."
                  : "Reason for sending back (required)..."
              }
              value={approvalRemarks}
              onChange={(e) => setApprovalRemarks(e.target.value)}
              autoFocus
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setApprovalModal(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setApprovalModal(false);
                }
              }}
              className="px-4 py-1.5 text-xs rounded text-white hover:bg-red-600 bg-red-500"
            >
              Cancel
            </button>
            <button
              disabled={actionLoading}
              onClick={handleConfirmAction}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleConfirmAction();
                }
              }}
              className={`px-4 py-1.5 text-xs rounded text-white font-semibold transition ${
                actionType === "APPROVE"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-blue-600 hover:bg-blue-700"
              } disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1`}
            >
              {actionLoading ? (
                <>
                  <svg
                    className="animate-spin h-3 w-3"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8z"
                    />
                  </svg>
                  Processing...
                </>
              ) : actionType === "APPROVE" ? (
                "Confirm Approve"
              ) : (
                "Send Back"
              )}
            </button>
          </div>
        </div>
      </Modal>
      {attachmentModal && (
        <Modal
          isOpen={attachmentModal}
          onClose={() => {
            setAttachmentModal(false);
            setSelectedAttachmentIndex(null);
          }}
          widthClass="p-4 w-[600px] h-[420px]"
        >
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-slate-700">
              Attachments
            </h2>

            {/* Drag & Drop Zone */}
            <div
              className="border-2 border-dashed border-indigo-300 rounded-lg p-4 text-center cursor-pointer hover:bg-indigo-50 transition"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files[0];
                if (file && selectedAttachmentIndex !== null) {
                  handleInputChange(
                    renameFile(file),
                    selectedAttachmentIndex,
                    "filePath",
                  );
                }
              }}
              onClick={() =>
                document.getElementById("modal-file-upload")?.click()
              }
            >
              <p className="text-sm text-slate-500">
                Drag & drop here, or{" "}
                <span className="text-indigo-600 font-medium underline">
                  click to browse
                </span>
              </p>
              {selectedAttachmentIndex !== null ? (
                <p className="text-xs text-indigo-500 mt-1">
                  Uploading to row:{" "}
                  <strong>{selectedAttachmentIndex + 1}</strong>
                </p>
              ) : (
                <p className="text-xs text-slate-400 mt-1">
                  Select a row below first
                </p>
              )}
            </div>

            {/* Hidden file input for drag & drop zone */}
            <input
              type="file"
              id="modal-file-upload"
              className="hidden"
              onChange={(e) => {
                if (e.target.files[0] && selectedAttachmentIndex !== null) {
                  handleInputChange(
                    renameFile(e.target.files[0]),
                    selectedAttachmentIndex,
                    "filePath",
                  );
                  e.target.value = "";
                }
              }}
              disabled={readOnly}
            />

            {/* Attachments Table */}
            <div className="max-h-[200px] overflow-auto">
              <div className="border-collapse bg-[#F1F1F0] shadow-sm overflow-auto">
                <table className="bg-gray-200 text-gray-800 text-sm table-auto w-full">
                  <thead className="py-2 font-medium sticky top-0">
                    <tr>
                      <th className="py-2 text-xs w-10 text-center border-r border-white/50">
                        S.No
                      </th>
                      <th className="py-2 text-xs w-60 text-center border-r border-white/50">
                        Name
                      </th>
                      <th className="py-2 text-xs w-60 text-center border-r border-white/50">
                        File
                      </th>
                      <th className="py-2 text-xs w-10 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attachments?.map((item, index) => (
                      <tr
                        key={index}
                        onClick={() => setSelectedAttachmentIndex(index)}
                        className={`transition-colors border-b border-gray-200 text-[12px] cursor-pointer ${
                          index === selectedAttachmentIndex
                            ? "bg-indigo-100 border-l-2 border-l-indigo-500"
                            : index % 2 === 0
                              ? "bg-white hover:bg-gray-50"
                              : "bg-gray-100 hover:bg-gray-50"
                        }`}
                      >
                        {/* S.No */}
                        <td className="border-r border-white/50 h-8 text-center">
                          {index + 1}
                        </td>

                        {/* Name */}
                        <td className="border-r border-white/50 h-8">
                          <input
                            type="text"
                            className="text-left rounded py-1 px-2 w-full focus:outline-none focus:ring focus:border-blue-300 bg-transparent"
                            value={item?.name}
                            onChange={(e) =>
                              handleInputChange(e.target.value, index, "name")
                            }
                            onClick={(e) => e.stopPropagation()}
                            disabled={readOnly}
                          />
                        </td>

                        {/* File */}
                        <td className="border-r border-white/50 h-8 px-2">
                          <div className="flex items-center gap-2">
                            {!readOnly && (
                              <label
                                htmlFor={`modal-row-upload-${index}`}
                                className="cursor-pointer flex items-center justify-center p-1 bg-gray-100 rounded hover:bg-gray-200"
                                title="Attach file"
                                onClick={(e) => e.stopPropagation()}
                              >
                                📎
                                <input
                                  type="file"
                                  id={`modal-row-upload-${index}`}
                                  className="hidden"
                                  onChange={(e) => {
                                    if (e.target.files[0]) {
                                      handleInputChange(
                                        renameFile(e.target.files[0]),
                                        index,
                                        "filePath",
                                      );
                                      e.target.value = "";
                                    }
                                  }}
                                  disabled={readOnly}
                                />
                              </label>
                            )}

                            {item.filePath ? (
                              <>
                                <span className="truncate max-w-[120px] text-green-700 font-medium">
                                  ✅ {item.filePath?.name ?? item.filePath}
                                </span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openPreview(item.filePath);
                                  }}
                                  className="text-blue-600 text-xs hover:underline"
                                >
                                  View
                                </button>
                                {!readOnly && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleInputChange("", index, "filePath");
                                    }}
                                    className="text-red-600 text-xs"
                                    title="Remove file"
                                    disabled={readOnly}
                                  >
                                    ✕
                                  </button>
                                )}
                              </>
                            ) : (
                              <span className="text-gray-400 italic text-xs">
                                No file
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="w-[30px] border-gray-200 h-8">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                addNewComments();
                              }}
                              disabled={readOnly}
                              className="flex items-center px-1 bg-blue-50 rounded"
                            >
                              <Plus size={18} className="text-blue-800" />
                            </button>
                            <button
                              className="flex items-center px-1 bg-red-50 rounded"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteRow(index);
                                if (selectedAttachmentIndex === index) {
                                  setSelectedAttachmentIndex(null);
                                }
                              }}
                              disabled={readOnly}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-red-800"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end pt-1">
              <button
                onClick={() => {
                  setAttachmentModal(false);
                  setSelectedAttachmentIndex(null);
                }}
                className="px-2 py-1 text-sm rounded bg-green-700 text-white hover:bg-green-800 border border-green-800"
              >
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}

      {printModalOpen && (
        <Modal
          isOpen={printModalOpen}
          onClose={() => setPrintModalOpen(false)}
          widthClass="w-[90%] h-[90%]"
        >
          <PDFViewer className="w-full h-full border-none">
            <OrderEntryPrintFormat
              data={singleData?.data}
              customerDetails={customerList?.data?.find(
                (c) => c.id === customerId,
              )}
              branchData={branchData?.data}
              qrCodeDataUrl={qrCodeDataUrl}
              styleItemList={styleItemList}
              itemSubGroupList={itemSubGroupList}
              itemGroupList={itemGroupList}
              gsmList={gsmList}
              uomList={uomList}
              sizeList={sizeList}
              hsnList={hsnList}
              totals={enrichedData}
              discountType={discountType}
              currencyCode={currencyCode}
              isCurrencySymbol={isCurrencySymbol}
              isCustomerExport={isCustomerExport}
              cityList={cityList}
              carriageFinalAmt={carriageFinalAmt}
            />
          </PDFViewer>
        </Modal>
      )}
      <TransactionLayout
        title="Packing"
        badge={<ModeChip id={id} readOnly={readOnly} />}
        closeIcon={<IoArrowBackCircleSharp className="w-7 h-7" />}
        onClose={onClose}
        onKeyDown={handleKeyDown}
        header={
          <div className="flex flex-col gap-2">
            <div className="flex flex-col xl:flex-row gap-1">
              {/* Basic Details */}

              <div className="w-fit border border-slate-200 p-1.5 bg-white rounded-md shadow-sm">
                <h2 className="text-[10px] font-bold text-gray-500 mb-1 uppercase border-b pb-0.5">
                  Basic Details
                </h2>
                <div className="flex gap-2">
                  <div className="w-36">
                    <TextInput
                      name="Packing No"
                      value={docId}
                      disabled={true}
                    />
                  </div>
                  <div className="w-24">
                    <DateInputNew
                      name="Packing Date"
                      value={docDate}
                      setValue={setDocDate}
                      disabled={true}
                      required={true}
                      type="date"
                    />
                  </div>
                </div>
              </div>

              <div className="flex-1 border border-slate-200 p-1.5 bg-white rounded-md shadow-sm">
                <h2 className="text-[10px] font-bold text-gray-500 mb-1 uppercase border-b pb-0.5">
                  Job Card Details
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-8 gap-2">
                  {id ? (
                    <div className="col-span-1">
                      <TextInput
                        name="Order No / Customer Po No"
                        value={findFromList(orderId, orderData?.data, "docId")}
                        disabled={true}
                        className="w-20"
                      />
                    </div>
                  ) : (
                    <div className="col-span-1">
                      <DropdownNew
                        name="Order No / Customer Po No"
                        dataList={orderData?.data}
                        value={orderId}
                        setValue={setOrderId}
                        required={true}
                        readOnly={childRecord.current > 0 || readOnly}
                        otherField={"docId"}
                        disabled={childRecord.current > 0 || readOnly || id}
                      />
                    </div>
                  )}

                  <div className="col-span-2">
                    <TextInput
                      name="Customer"
                      placeholder="Contact number"
                      value={findFromList(
                        customerId,
                        customerList?.data,
                        "name",
                      )}
                      disabled={true}
                      className="w-20"
                    />
                  </div>
                  {id ? (
                    <div className="col-span-1">
                      <TextInput
                        name="Job Card No"
                        value={findFromList(orderId, orderData?.data, "docId")}
                        disabled={true}
                        className="w-20"
                      />
                    </div>
                  ) : (
                    <div className="col-span-1">
                      <DropdownNew
                        name="Job Card No"
                        dataList={jobcards || []}
                        value={jobCardId}
                        setValue={setJobCardId}
                        required={true}
                        readOnly={childRecord.current > 0 || readOnly}
                        otherField={"docId"}
                        disabled={childRecord.current > 0 || readOnly || id}
                      />
                    </div>
                  )}
                  <DropdownInput
                    name="Branch"
                    options={
                      branchList
                        ? dropDownListObject(
                            id
                              ? branchList?.data
                              : branchList?.data?.filter((item) => item.active),
                            "branchName",
                            "id",
                          )
                        : []
                    }
                    value={locationId}
                    setValue={(value) => {
                      setLocationId(value);
                      setStoreId("");
                    }}
                    required={true}
                    readOnly={id}
                    // autoFocus={true}
                  />
                  <DropdownWithModal
                    name="Location"
                    options={dropDownListObject(
                      id
                        ? storeOptions
                        : storeOptions?.filter((item) => item?.active),
                      "storeName",
                      "id",
                    )}
                    value={storeId}
                    setValue={setStoreId}
                    required={true}
                    readOnly={readOnly}
                    className={`w-[150px]`}
                    // disabled={childRecord.current > 0}
                    addNewLabel="+ Add New Location"
                    childComponent={LocationMaster}
                    addNewModalWidth="w-[40%] h-[48%]"
                    disabled={id}
                  />
                </div>
              </div>
            </div>
          </div>
        }
        detailsLayout="default"
        detailsLayouts={["default"]}
        gridItems={
          <PackingItems
            orderItems={orderItems}
            setOrderItems={setOrderItems}
            readOnly={readOnly || childRecord?.current > 0}
            styleItemList={styleItemList}
            sizeList={sizeList}
            styleList={styleList}
            uomList={uomList}
            gsmList={gsmList}
            id={id}
            itemGroupList={itemGroupList}
            sizeTemplateList={sizeTemplateList}
            hsnList={hsnList}
            requirementRef={requirementRef}
            childRecord={childRecord}
            itemSubGroupList={itemSubGroupList}
            enrichedItems={enrichedData}
            taxTemplateId={taxTemplateId}
            conversionType={conversionType}
            isSupplierOutside={isSupplierOutside}
            orderType={orderType}
            isCustomerExport={isCustomerExport}
            currencyCode={currencyCode}
            isCurrencySymbol={isCurrencySymbol}
          />
        }
        footer={
          <>
            <ReusableFormFooterNew
              sections={[
                {
                  title: "Terms & Condtions",
                  value: requirements,
                  onChange: setRequirements,
                  placeholder: "Enter Terms & Condtions...",
                  readOnly: readOnly || childRecord.current > 0,
                  ref: requirementRef,
                },
                {
                  title: "Remarks",
                  value: remarks,
                  onChange: setRemarks,
                  placeholder: "Additional notes...",
                  readOnly: readOnly || childRecord.current > 0,
                },
              ]}
            />
            <div className="flex flex-col md:flex-row gap-2 justify-between mt-4">
              {/* Left Buttons */}
              <div className="flex gap-2 flex-wrap">
                {!isDisabled && !readOnly && (
                  <>
                    <button
                      onClick={() => saveData("close")}
                      disabled={isDisabled || readOnly}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          saveData("close");
                          e.stopPropagation();
                        }
                      }}
                      className="bg-indigo-500 text-white px-2 py-1 rounded hover:bg-indigo-600 flex items-center text-xs"
                    >
                      <HiOutlineRefresh className="w-4 h-4 mr-2" />
                      {id ? "Update & Close" : "Save & Close"}
                    </button>
                    <button
                      onClick={() => saveData("new")}
                      disabled={isDisabled || readOnly}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          e.stopPropagation();
                          saveData("new");
                        }
                      }}
                      className="bg-indigo-500 text-white px-2 py-1 rounded hover:bg-indigo-600 flex items-center text-xs"
                    >
                      <FiSave className="w-4 h-4 mr-2" />
                      {id ? "Update & New" : " Save & New"}
                    </button>
                  </>
                )}

                {status === "REJECTED" && (
                  <button
                    onClick={() => saveData("close", { submitApproval: true })}
                    disabled={readOnly}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.stopPropagation();
                        saveData("close", { submitApproval: true });
                      }
                    }}
                    title="Submit Approval"
                    className="bg-green-700 text-white px-2 py-1 rounded hover:bg-green-800 flex items-center text-xs"
                  >
                    <FiSend className="w-4 h-4" />
                  </button>
                )}
                {id && status === "PENDING" && canApprove && (
                  <button
                    onClick={() => {
                      handleApprovalAction("REJECT");
                    }}
                    disabled={readOnly}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.stopPropagation();
                        handleApprovalAction("REJECT");
                      }
                    }}
                    title="Send Back for Review"
                    className="bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 flex items-center text-xs"
                  >
                    <MdKeyboardDoubleArrowLeft className="w-4 h-4" />
                  </button>
                )}
                {id && status === "PENDING" && canApprove && (
                  <button
                    onClick={() => {
                      handleApprovalAction("APPROVE");
                    }}
                    disabled={readOnly}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.stopPropagation();
                        handleApprovalAction("APPROVE");
                      }
                    }}
                    title="Approve"
                    className="bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 flex items-center text-xs"
                  >
                    <FiCheck className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex gap-2 flex-wrap">
                {!id ||
                  (readOnly && (
                    <button
                      className="bg-yellow-600 text-white px-4 py-1 rounded hover:bg-yellow-700 flex items-center text-xs"
                      onClick={() =>
                        hasPermission(() => setReadOnly(false), "edit")
                      }
                      disabled={isDisabled}
                    >
                      <FiEdit2 className="w-4 h-4 mr-2" />
                      Edit
                    </button>
                  ))}
                {id &&
                  (status === "APPROVED" || status === "NOT_CONFIGURED") && (
                    <button
                      onClick={() => {
                        if (qrRef.current) {
                          setQrCodeDataUrl(
                            qrRef.current.toDataURL("image/png"),
                          );
                        }
                        setPrintModalOpen(true);
                      }}
                      className="bg-slate-600 text-white px-2 py-1 rounded hover:bg-slate-700 flex items-center text-xs"
                    >
                      <FiFileText className="w-4 h-4 mr-2" />
                      PDF Export
                    </button>
                  )}
              </div>
            </div>
          </>
        }
      />
    </>
  );
};
export default PackingForm;
