/************************************************
 * @파일명 : workDiaryList.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 9. 14. 오전 10:24:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var viewType = "";
var isSave = false;

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var user = userInfoMap.getDatas();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("dsYngbgsObservRcordList").setSort("TRPR_NM_ENCPT");
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            setDtlCrud("READ");
        }
        
        util.Control.redraw(app, "grpData");
        util.Control.redraw(app, "grpSearch");
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    var subSave = app.lookup("subSave");
    
    //     저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            var msg = subSave.getMetadata("msg");
            if (msg) {
                util.Msg.alert(app, msg);
                return false;
            }
            
            isSave = true;
            
            app.lookup("dmDtlParam").build(app.lookup("dsWorkDiary").getRowData(0))
            doList("save");
        }
    });
}

/**
 * 청소년 관찰기록 미등록 데이터 조회
 */
function doSelectTrpr() {
    
    var dsYngbgsObservRcordList = app.lookup("dsYngbgsObservRcordList");
    
    // 과정과 생활동 둘다 선택을 해야지만 작동
    if (ValueUtil.isNull(app.lookup("cmb2").value) || ValueUtil.isNull(app.lookup("cmb3").value))
        return false;
    
    //조회 서브미션 호출
    util.Submit.send(app, "subYngbgsObservRcord", function(pbSuccess) {
        if (pbSuccess) {
            
            dsYngbgsObservRcordList.setSort("TRPR_NM_ENCPT");
            
            // 야간담당자가 아니라면 관찰기록 입력 제한
            setTxa3ReadOnly();
            
            // 조회된 데이터 상태값 insert로 변경
            dsYngbgsObservRcordList.setRowStateAll(cpr.data.tabledata.RowState.INSERTED);
        }
    });
}

/**
 * 야간담당자가 아니라면 관찰기록 입력 제한
 */
function setTxa3ReadOnly() {
    var dsWorkDiary = app.lookup("dsWorkDiary").getRow(0);
    var dsPic = app.lookup("dsPic");
    var txa3 = app.lookup("txa3");
    
    txa3.readOnly = true;
    if (dsPic.findFirstRow("SRVC_EXCN_BIZ_NO == '" + dsWorkDiary.getValue("SRVC_EXCN_BIZ_NO") + "' && ALTMNT_GROUP_SCLAS_SE_CD == '" + dsWorkDiary.getValue("ALTMNT_GROUP_SCLAS_SE_CD") + "' && (TKCG_RELM_SE_CD == '07' || TKCG_RELM_SE_CD == '08')"))
        txa3.readOnly = false;
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    
    var voDsWorkDiary = app.lookup("dsWorkDiary");
    var voDsWorkCnList = app.lookup("dsWorkCnList");
    var voDsYngbgsObservRcordList = app.lookup("dsYngbgsObservRcordList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    if (!poData) return;
    
    // 기존 데이터 초기화
    voDsWorkDiary.clear();
    voDsWorkCnList.clear();
    voDsYngbgsObservRcordList.clear();
    voDmDtlParam.clear();
    isSave = false;
    
    // 전달받은 데이터맵 빌드
    voDmDtlParam.build(poData);
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (psType == "CREATE") {
            
            //등록 시
            voDsWorkDiary.insertRowData(0, false, voDmDtlParam.getDatas());
            setInitSelect(poData);
            setDtlCrud(psType);
            doSelectTrpr();
        } else if (psType == "READ") {
            
            //조회 시
            doList();
        }
    });
    
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var dsPic = app.lookup("dsPic");
    var dsWorkDiary = app.lookup("dsWorkDiary");
    
    viewType == psType;
    
    util.Control.setEnable(app, false, "grpSearch");
    util.Control.setReadOnly(app, true, ["grpData", "grpSearch"]);
    util.Control.setVisible(app, false, ["btn1", "btn3", "btn4", "btn6"]);
    
    if (psType == "READ") {
        // 로그인한 사용자가 작성자일경우
        var modiAuth = app.lookup("dsWorkDiary").getValue(0, "MNGR_IDNTY_YN") == "N" && dsPic.findFirstRow("getValue(\"SRVC_EXCN_BIZ_NO\") == '" + dsWorkDiary.getValue(0, "SRVC_EXCN_BIZ_NO") + "' && getValue(\"ALTMNT_GROUP_SCLAS_SE_CD\") == '" + dsWorkDiary.getValue(0, "ALTMNT_GROUP_SCLAS_SE_CD") + "' && getValue(\"PIC_NO\") == '" + user["ENFSN_NO"] + "'");
        if (modiAuth)
            app.lookup("btn4").visible = true;
        
        // 로그인한 사용자가 관리자일경우
        var vsGroupAuthrtSeCd = user["GROUP_AUTHRT_SE_CD"].substr(1, 2);
        var apprAuth = (vsGroupAuthrtSeCd == "00" || vsGroupAuthrtSeCd == "10" || vsGroupAuthrtSeCd == "20") && app.lookup("dsWorkDiary").getValue(0, "MNGR_IDNTY_YN") == "N";
        if (apprAuth)
            app.lookup("btn1").visible = true;
        
    } else {
        util.Control.setReadOnly(app, false, "grpData");
        util.Control.setVisible(app, true, "btn3");
        
        // 야간담당자가 아니라면 관찰기록 입력 제한
        setTxa3ReadOnly();
        
        if (psType == "UPDATE") {
            util.Control.setVisible(app, true, "btn6");
            
        } else if (psType == "CREATE") {
            util.Control.setEnable(app, true, "grpSearch");
            util.Control.setReadOnly(app, false, "grpSearch");
            app.lookup("cmb1").focus();
            
        }
    }
    
    util.Control.redraw(app, "grpData");
    util.Control.redraw(app, "grpSearch");
}

/**
 * 목록버튼 클릭 시 세팅했던 모든 데이터 초기화(isSave는 목록버튼 이벤트에서 별도 초기화)
 */
function clearData() {
    
    app.lookup("comGridTitle1").rowCount = 0;
    app.lookup("comGridTitle2").rowCount = 0;
    
    app.getContainer().scrollTo(0, 0);
}

/**
 * 등록시 콤보박스 초기설정
 */
function setInitSelect(poData) {
    
    var cmbBizYr = app.lookup("cmb1");
    var cmbInst = app.lookup("cmb4");
    var cmbSrvcExcnBiz = app.lookup("cmb2");
    var cmbAltmntGroup = app.lookup("cmb3");
    
    setSrvcExcnBizFilter();
    
    if (ValueUtil.isNull(poData["BIZ_YR"]) && cmbBizYr.getItemByValue(moment().year())) cmbBizYr.selectItemByValue(moment().year());
    if (ValueUtil.isNull(poData["INST_NO"]) && cmbInst.getItemCount() == 2) cmbInst.selectItem(1);
    if (ValueUtil.isNull(poData["SRVC_EXCN_BIZ_NO"]) && cmbSrvcExcnBiz.getItemCount() == 2) cmbSrvcExcnBiz.selectItem(1);
    else if (!cmbSrvcExcnBiz.getItemByValue(poData["SRVC_EXCN_BIZ_NO"])) cmbSrvcExcnBiz.selectItem(0);
    if (ValueUtil.isNull(poData["ALTMNT_GROUP_SCLAS_SE_CD"]) && cmbAltmntGroup.getItemCount() == 2) cmbAltmntGroup.selectItem(1);
    else if (!cmbAltmntGroup.getItemByValue(poData["ALTMNT_GROUP_SCLAS_SE_CD"])) cmbAltmntGroup.selectItem(0);
    
    app.lookup("dti1").value = moment().format('YYYYMMDD');
}

/**
 * 생활동관리에 등록안된 과정 필터
 */
function setSrvcExcnBizFilter() {
    
    var srvcExcnFilter = '';
    
    app.lookup("dsPic").forEachOfUnfilteredRows(function(dataRow) {
        if (srvcExcnFilter)
            srvcExcnFilter = srvcExcnFilter + " || ";
        srvcExcnFilter = srvcExcnFilter + "SRVC_EXCN_BIZ_NO == '" + dataRow.getValue("SRVC_EXCN_BIZ_NO") + "'";
    });
    app.lookup("dsSrvcExcnBizCmb").setFilter(srvcExcnFilter);
    
    setAltmntGroupFilter();
}

/**
 * 생활동관리에 등록안된 생활동 필터
 */
function setAltmntGroupFilter() {
    
    var altmntGroupFilter = '';
    
    app.lookup("dsPic").forEachOfUnfilteredRows(function(dataRow) {
        if (dataRow.getValue("SRVC_EXCN_BIZ_NO") == app.lookup("cmb2").value || ValueUtil.isNull(app.lookup("cmb2").value)) {
            if (altmntGroupFilter)
                altmntGroupFilter = altmntGroupFilter + " || ";
            altmntGroupFilter = altmntGroupFilter + "CMMNS_CD_VALUE == '" + dataRow.getValue("ALTMNT_GROUP_SCLAS_SE_CD") + "'";
        }
    });
    
    if (altmntGroupFilter)
        app.lookup("dsAltmntGroupSclasSeCd").setFilter(altmntGroupFilter);
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    var dsWorkDiary = app.lookup("dsWorkDiary").getRow(0);
    var dsWorkCnList = app.lookup("dsWorkCnList");
    var dsYngbgsObservRcordList = app.lookup("dsYngbgsObservRcordList");
    
    if (!util.validate(app, "grpSearch")) return false;
    
    for (var i = 0; i < dsWorkCnList.getRowCount(); i++) {
        if (!dsWorkCnList.getValue(i, "BGNG_HR")) {
            util.Msg.alert(app, "WRN-M001", "근무내용 추가/수정시 시작시간");
            app.lookup("grd1").focusCell(i, "BGNG_HR");
            return false;
        }
        if (!dsWorkCnList.getValue(i, "END_HR")) {
            util.Msg.alert(app, "WRN-M001", "근무내용 추가/수정시 종료시간");
            app.lookup("grd1").focusCell(i, "END_HR");
            return false;
        }
        if (!dsWorkCnList.getValue(i, "WORK_CN")) {
            util.Msg.alert(app, "WRN-M001", "근무내용 추가/수정시 근무내용");
            app.lookup("grd1").focusCell(i, "WORK_CN");
            return false;
        }
    }
    
    var alert = '';
    for (var idx = 0; idx < dsYngbgsObservRcordList.getRowCount(); idx++) {
        if (dsYngbgsObservRcordList.getValue(idx, "PERIOD_MEDCIN_TAKNG_SE_CD") == "" || dsYngbgsObservRcordList.getValue(idx, "PERIOD_MEDCIN_TAKNG_SE_CD") == null) {
            alert = "모든 대상자에 대한 정기적인 약 복용 여부를 체크해주셔야 합니다.";
            break;
        } else if (dsYngbgsObservRcordList.getValue(idx, "PERIOD_MEDCIN_TAKNG_SE_CD") != 1) {
            if (dsYngbgsObservRcordList.getValue(idx, "PERIOD_MEDCIN_TAKNG") == "" || dsYngbgsObservRcordList.getValue(idx, "PERIOD_MEDCIN_TAKNG") == null) {
                alert = "정기적인 약 복용을 하는 대상자는 복용시기를 선택해주셔야합니다.";
            }
        }
    }
    if (alert) {
        util.Msg.alert(app, alert);
        return false;
    }
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        
        dsWorkCnList.getRowStatedIndices(cpr.data.tabledata.RowState.MODIFIED).forEach(function(idx) {
            
            dsWorkCnList.setValue(idx, "SRVC_EXCN_BIZ_NO", dsWorkDiary.getValue("SRVC_EXCN_BIZ_NO"));
            dsWorkCnList.setValue(idx, "ALTMNT_GROUP_SCLAS_SE_CD", dsWorkDiary.getValue("ALTMNT_GROUP_SCLAS_SE_CD"));
            dsWorkCnList.setValue(idx, "WRT_YMD", dsWorkDiary.getValue("WRT_YMD"));
        });
        
        dsYngbgsObservRcordList.getRowStatedIndices(cpr.data.tabledata.RowState.MODIFIED).forEach(function(idx) {
            
            dsYngbgsObservRcordList.setValue(idx, "WRT_YMD", dsWorkDiary.getValue("WRT_YMD"));
        });
        
        doSave("save");
    });
}

/*
 * "수정" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    
    app.lookup("dsWorkDiary").revert();
    app.lookup("dsWorkCnList").revert();
    app.lookup("dsYngbgsObservRcordList").revert();
    
    setDtlCrud("READ");
}

/*
 * "목록" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e) {
    
    clearData();
    
    var hostApp = app.getHostAppInstance();
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1, isSave);
    }
}

/*
 * "관리자 확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    
    util.Msg.confirm(app, "승인하시겠습니까?", null, function() {
        
        app.lookup("dsWorkDiary").setValue(0, "MNGR_IDNTY_YN", "Y");
        app.lookup("dsWorkDiary").setValue(0, "MNGR_NO", user["ENFSN_NO"]);
        
        doSave();
    });
}

/*
 * 그리드에서 insert 이벤트 발생 시 호출.
 * Grid의 행이 추가되었을 때 이벤트.
 */
function onGrd1Insert(e) {
    
    var grd1 = e.control;
    var rowIdx = e.rowIndex;
    
    grd1.setCellValue(rowIdx, 3, user["USER_NM"]);
    grd1.setCellValue(rowIdx, 5, user["ENFSN_NO"]);
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange5(e) {
    var rdb1 = e.control;
    
    for (var idx = 0; idx < app.lookup("grd2").getRowCount(); idx++) {
        if (app.lookup("grd2").getCellValue(idx, 2) == '1') {
            app.lookup("grd2").setCellValue(idx, 3, null);
        }
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    
    var cmbSrvcExcn = app.lookup("cmb2");
    
    if (cmbSrvcExcn.getItemCount() == 2)
        cmbSrvcExcn.selectItem(1);
    else if (!cmbSrvcExcn.getItemByValue(cmbSrvcExcn.value))
        cmbSrvcExcn.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e) {
    var cmb2 = app.lookup("cmb2");
    var cmb3 = app.lookup("cmb3");
    
    if (cmb2.getItemCount() == 2)
        cmb2.selectItem(1);
    else if (!cmb2.getItemByValue(cmb2.value))
        cmb2.selectItem(0);
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else if (!cmb3.getItemByValue(cmb3.value))
        cmb3.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb2 = e.control;
    var cmbAltmntGroup = app.lookup("cmb3");
    var voDsSrvcExcnBizCmb = app.lookup("dsSrvcExcnBizCmb");
    
    // 생활동 필터 설정
    setAltmntGroupFilter();
    
    if (cmbAltmntGroup.getItemCount() == 2)
        cmbAltmntGroup.selectItem(1);
    else if (!cmbAltmntGroup.getItemByValue(cmbAltmntGroup.value))
        cmbAltmntGroup.selectItem(0);
    
    app.lookup("cmb1").selectItemByValue(voDsSrvcExcnBizCmb.getValue(cmb2.getSelectedDataSetIndices(), "BIZ_YR"), false);
    app.lookup("cmb4").selectItemByValue(voDsSrvcExcnBizCmb.getValue(cmb2.getSelectedDataSetIndices(), "INST_NO"), false);
    
    // 청소년 관찰기록 조회
    doSelectTrpr();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e) {
    
    // 청소년 관찰기록 조회
    doSelectTrpr();
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeDelete(e) {
    var dsWorkCnList = app.lookup("dsWorkCnList");
    var grd1 = app.lookup("grd1");
    
    if (grd1.getSelectedRow().getValue("PIC_NO") != user["ENFSN_NO"]) {
        util.Msg.alert(app, "본인이 작성하지 않은 근무내용은 삭제 할 수 없습니다.");
        e.preventDefault();
    }
}