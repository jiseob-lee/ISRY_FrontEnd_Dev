/************************************************
 * @파일명 : itgcm_sc_std_041.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 3. 15. 오후 1:53:04
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsSysMenuNo = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsYear = moment().subtract(0, "months").format("YYYY"); // 오늘일자(YYYY)
var vsHour = moment().format("HH:mm"); // 현재시간(HH:mm)
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var trprInfoNo = null;

var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
//var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");   // 단위업무
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

var msCrudType = "READ"; // step에 따른 탭 상태
var vsSrvcBizSeCd = ""; // 서비스사업번호(BZ)

var rtnVal;

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 데이터 저장
 */
function doSave(sType) {
    
    //	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    //	if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
    //	
    //	// 그리드 내 컬럼 유효성 체크
    //	if (!util.validate(app, "grdList")) return false;
    //	
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "INF-M000", "저장 되었습니다!");
                
            // 저장 후 재조회를 위한 서비스사업번호((BZ))를 반환받는다.
            vsSrvcBizSeCd = app.lookup("subSave").getMetadata("EXCN_SRVC_BIZ_CL_NO");
            if(ValueUtil.isNull(app.lookup("dmExcnSrvcBizClList").getValue("EXCN_SRVC_BIZ_CL_NO"))){
                util.DataMap.setValue(app, "dmExcnSrvcBizClList", "EXCN_SRVC_BIZ_CL_NO", vsSrvcBizSeCd);    
            }
            
            // 저장 및 재조회 완료 후 조회상태 변경
            fn_setDtlCrud("READ");
            app.lookup("dsExcnSrvcDetaiaBizList").commit();
            
            doList();
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
    if (psType == "READ") {
        
        msCrudType = "READ";
        
        util.Control.setReadOnly(app, true, ["grpData"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]); // 저장, 삭제, 취소
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]); // 수정, 삭제
    } else {
        
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            // 데이터셋 클리어
            app.lookup("dsExcnSrvcDetaiaBizList").clear(); // 서비스실행사업목록
            util.Control.setValue(app, "dti3", vsYear);
            
            util.Control.setVisible(app, true, ["btnSave"]); // 저장, 목록, 닫기
            util.Control.setVisible(app, false, ["btnUpdate", "btnRestore", "btnDelete"]); // 수정, 삭제, 취소
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            util.Control.setReadOnly(app, false, ["grpData"]);
            util.Control.setVisible(app, true, ["btnSave", "btnRestore"]); // 저장, 취소
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]); // 수정, 삭제, 목록, 닫기
        }
    }
    
    util.Control.redraw(app, "grpData");
}

/**
 * 서비스실행사업 목록조회 함수
 */
function doList() {
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grpData");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            var initValue = app.getAppProperty("data");
            var dmExcnSrvcBizClList = app.lookup("dmExcnSrvcBizClList");
            if (null != initValue) {
                // 최초로 넘겨주는 값.
                dmExcnSrvcBizClList.setValue("EXCN_SRVC_BIZ_CL_NO", initValue["EXCN_SRVC_BIZ_CL_NO"]);
                dmExcnSrvcBizClList.setValue("UNT_TASKWK_SE_CD", initValue["UNT_TASKWK_SE_CD"]);
                dmExcnSrvcBizClList.setValue("SRVC_BIZ_NM", initValue["SRVC_BIZ_NM"]);
                dmExcnSrvcBizClList.setValue("BIZ_YR", initValue["BIZ_YR"]);
                dmExcnSrvcBizClList.setValue("BIZ_CL_SE_CD", initValue["BIZ_CL_SE_CD"]);
                dmExcnSrvcBizClList.setValue("BGT_AMT", initValue["BGT_AMT"]);
                dmExcnSrvcBizClList.setValue("CTPV_CD", initValue["CTPV_CD"]);
                dmExcnSrvcBizClList.setValue("SGG_CD", initValue["SGG_CD"]);
                dmExcnSrvcBizClList.setValue("SGG_NM", initValue["SGG_NM"]);
                dmExcnSrvcBizClList.setValue("USE_YN", initValue["USE_YN"]);
                dmExcnSrvcBizClList.setValue("FRST_REG_DT", initValue["FRST_REG_DT"]);
                
                app.lookup("dmSearch").setValue("EXCN_SRVC_BIZ_CL_NO", initValue["EXCN_SRVC_BIZ_CL_NO"]);
                selectSgg(true);
            } else {
                dmExcnSrvcBizClList.setValue("UNT_TASKWK_SE_CD", untTaskwk);
                selectSgg(false);
            }
            fn_setDtlCrud(app.getAppProperty("type"));
        }
    });
}

function selectSgg(bList){
    util.Submit.send(app, "subSggList", function(pbSuccess) {
        if (pbSuccess) {
            if(bList){
                doList();
            }
        }
    });
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnUpdate = e.control;
    
    fn_setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnRestore = e.control;
    app.lookup("dsExcnSrvcDetaiaBizList").revert();
    
    fn_setDtlCrud("READ");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    var dmExcnSrvcBizClList = app.lookup("dmExcnSrvcBizClList");
    if(ValueUtil.isNull(dmExcnSrvcBizClList.getValue("SRVC_BIZ_NM"))){
        util.Msg.alert(app, "실행서비스 사업명을 입력해 주세요.");
        return;
    }
    if(ValueUtil.isNull(dmExcnSrvcBizClList.getValue("BIZ_YR"))){
        util.Msg.alert(app, "사업연도를 입력해 주세요.");
        return;
    }
    if(ValueUtil.isNull(dmExcnSrvcBizClList.getValue("BIZ_YR"))){
        util.Msg.alert(app, "사업연도를 입력해 주세요.");
        return;
    }
    
    var dsExcnSrvcDetaiaBizList = app.lookup("dsExcnSrvcDetaiaBizList");
    for(var i = 0; i < dsExcnSrvcDetaiaBizList.getRowCount(); i++){
        var rowState = app.lookup("grdList").getRowState(i);
        if(rowState != cpr.data.tabledata.RowState.DELETED ){ // 삭제가 아닌경우만 validation 체크
            var rowNum = i + 1;
            var alertMsg = "실행사업 목록 " + rowNum + "행의\n"
            if(ValueUtil.isNull(dsExcnSrvcDetaiaBizList.getValue(i, "EXCN_SRVC_DETAIA_BIZ_NM"))){
                alertMsg += "'실행서비스 세부사업명'을 입력해 주세요."
                util.Msg.alert(app, alertMsg);
                return;
            }
            if(ValueUtil.isNull(dsExcnSrvcDetaiaBizList.getValue(i, "EXCN_SRVC_DETAIA_BIZ_CL_SE_CD"))){
                alertMsg += "'실행서비스 세부사업구분'을 선택해 주세요."
                util.Msg.alert(app, alertMsg);
                return;
            }
            if(ValueUtil.isNull(dsExcnSrvcDetaiaBizList.getValue(i, "BIZ_BGNG_YMD"))){
                alertMsg += "'세부사업시작일자'를 입력해 주세요."
                util.Msg.alert(app, alertMsg);
                return;
            }
            if(ValueUtil.isNull(dsExcnSrvcDetaiaBizList.getValue(i, "BIZ_END_YMD"))){
                alertMsg += "'세부사업종료일자'를 입력해 주세요."
                util.Msg.alert(app, alertMsg);
                return;
            }
            if(ValueUtil.isNull(dsExcnSrvcDetaiaBizList.getValue(i, "BGT_EXCN_AMT")) || dsExcnSrvcDetaiaBizList.getValue(i, "BGT_EXCN_AMT") == 0){
                alertMsg += "'예산실행금액'을 입력해 주세요."
                util.Msg.alert(app, alertMsg);
                return;
            }
            if(dsExcnSrvcDetaiaBizList.getValue(i, "BIZ_BGNG_YMD") > dsExcnSrvcDetaiaBizList.getValue(i, "BIZ_END_YMD")){
                alertMsg += "'세부사업종료일자'는 '세부사업시작일자'보다 작을 수 없습니다."
                util.Msg.alert(app, alertMsg);
                return;
            }
        }
    }
    util.Msg.confirm(app, "CRM-M001", null, function() {
        
        // 저장 하시겠습니까?
        doSave("SAVE"); // 상세저장
    }, function() {
        
    }, "저장확인");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e) {
    
    var comBtnGrid1 = e.control;
    var objGrd = app.lookup("grdList");
    var objDs = objGrd.dataSet;
    var rowIdx = objGrd.getSelectedRow().getIndex();
    
    var excnSrvcBizClNo = app.lookup("dmExcnSrvcBizClList").getValue("EXCN_SRVC_BIZ_CL_NO");
    objDs.setValue(rowIdx, "USE_YN", "Y");
    if(!ValueUtil.isNull(excnSrvcBizClNo)){
        objDs.setValue(rowIdx, "EXCN_SRVC_BIZ_CL_NO", excnSrvcBizClNo);
    }
    
    var dsExcnSrvcDetaiaBizClSeCd = app.lookup("dsExcnSrvcDetaiaBizClSeCd");
    if(dsExcnSrvcDetaiaBizClSeCd.getRowCount() == 1){
        var dsExcnSrvcDetaiaBizVal = dsExcnSrvcDetaiaBizClSeCd.getValue(0, "CMMNS_CD_VALUE");
        objDs.setValue(rowIdx, "EXCN_SRVC_DETAIA_BIZ_CL_SE_CD", dsExcnSrvcDetaiaBizVal);
    }
    objGrd.redraw();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    var btnClose = e.control;
    /** @type cpr.controls.MDIFolder */
    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
    var appId = app.id;
    if (appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
    }
    
    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e) {
    var sipb1 = e.control;
    
    var sipb1 = e.control;
    var detailUrl = "app/itgcm/bizcmmns/popup/sggInqPop";
    var detailTitle = "사업시군구 조회";
    var dmExcnSrvcBizClList = app.lookup("dmExcnSrvcBizClList");
    if (!ValueUtil.isNull(dmExcnSrvcBizClList.getValue("SGG_CD"))) {
        var vsCtpvCd = dmExcnSrvcBizClList.getValue("SGG_CD").substring(0, 2); // 시도코드
        
    } else {
        vsCtpvCd = "";
    }
    var vsSggNm = dmExcnSrvcBizClList.getValue("SGG_NM"); // 시군구명
    var vsSggCd = dmExcnSrvcBizClList.getValue("SGG_CD"); // 활동대상지역시군구코드
    var voInitValue = {
        "CTPV_CD": vsCtpvCd
            //                          ,"SGG_NM"  : vsSggNm
            ,
        "SGG_CD": vsSggCd
    };
    
    util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if (!ValueUtil.isNull(voReturnVal)) {
            
            //util.Control.setValue(app, "sipb_PIC_NO",  voReturnVal["ENFSN_NO"]);       // 접수담당자번호
            //util.Control.setValue(app, "ipb_PIC_NM",   voReturnVal["FLNM"]);           // 접수담당자명
            
            dmExcnSrvcBizClList.setValue("SGG_CD", voReturnVal["SGG_CD"]); // 활동대상지역시군구코드
            dmExcnSrvcBizClList.setValue("CTPV_CD", voReturnVal["CTPV_SE_CD"]); // 활동대상지역시도코드
            dmExcnSrvcBizClList.setValue("SGG_NM", voReturnVal["CTPV_NM"] + " " + voReturnVal["SGG_NM"]);
            
            util.Control.redraw(app, "grp1");
            util.Control.redraw(app, "grp2");
        }
    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGrid1BeforeDelete(e){
    /*
    var grdList = app.lookup("grdList");
    var nRow = grdList.getSelectedRowIndex();
    var rowState = grdList.getRowState(nRow);
    if(rowState != 2){
        e.preventDefault();
        util.Msg.alert(app, "저장된 데이터는 삭제 하실 수 없습니다.");
    }
    */
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb8SelectionChange(e){
    var grdList = app.lookup("grdList");
    var nRow = grdList.getSelectedRowIndex();
    var dsExcnSrvcDetaiaBizList = app.lookup("dsExcnSrvcDetaiaBizList");
    dsExcnSrvcDetaiaBizList.setValue(nRow, "SGG_CD", "");
    dsExcnSrvcDetaiaBizList.setValue(nRow, "INST_NO_CN", "");
    dsExcnSrvcDetaiaBizList.setValue(nRow, "INST_NO_NM", "");
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb9SelectionChange(e){
    var grdList = app.lookup("grdList");
    var nRow = grdList.getSelectedRowIndex();
    var dsExcnSrvcDetaiaBizList = app.lookup("dsExcnSrvcDetaiaBizList");
    dsExcnSrvcDetaiaBizList.setValue(nRow, "INST_NO_CN", "");
    dsExcnSrvcDetaiaBizList.setValue(nRow, "INST_NO_NM", "");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var grdList = app.lookup("grdList");
    var nRow = grdList.getSelectedRowIndex();
    var dsExcnSrvcDetaiaBizList = app.lookup("dsExcnSrvcDetaiaBizList");
    var instNoCn = dsExcnSrvcDetaiaBizList.getValue(nRow, "INST_NO_CN");
    var voInitValue = {"INST_NO_CN" : instNoCn};
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationMulti", "기관검색", 1200, 700, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            dsExcnSrvcDetaiaBizList.setValue(nRow, "INST_NO_CN", voReturnVal.getValue("INST_NOS"));
            dsExcnSrvcDetaiaBizList.setValue(nRow, "INST_NO_NM", voReturnVal.getValue("INST_NMS"));
            dsExcnSrvcDetaiaBizList.setValue(nRow, "CTPV_CD"   , "");
            dsExcnSrvcDetaiaBizList.setValue(nRow, "SGG_CD"    , "");
        }
        
        util.Control.redraw(app, "grdList");
    },voInitValue);
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){
    var grdList = app.lookup("grdList");
    var nRow = grdList.getSelectedRowIndex();
    var dsExcnSrvcDetaiaBizList = app.lookup("dsExcnSrvcDetaiaBizList");
    dsExcnSrvcDetaiaBizList.setValue(nRow, "INST_NO_CN", "");
    dsExcnSrvcDetaiaBizList.setValue(nRow, "INST_NO_NM", "");
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    var dsExcnSrvcDetaiaBizList = app.lookup("dsExcnSrvcDetaiaBizList");
    if(dsExcnSrvcDetaiaBizList.getRowCount() > 0){
        util.Msg.alert(app, "실행서비스 세부사업이 등록된 경우\n실행서비스 사업을 삭제 할 수 없습니다.", null, function(){
            }, "서비스사업");
            return false;
    }
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        util.Submit.send(app, "subDel", function(pbSuccess) {
            if (pbSuccess) {
                // 430삭제
            }
        });
        
    });
    
}
