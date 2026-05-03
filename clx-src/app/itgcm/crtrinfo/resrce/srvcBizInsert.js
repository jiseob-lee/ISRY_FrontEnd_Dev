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

var msCrudType = ""; // step에 따른 탭 상태
var vsSrvcBizSeCd = ""; // 서비스사업번호(BZ)

var rtnVal;

/* 버튼권한 제어*/
var inqUseYn = "";     //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = "";     //상세조회버튼사용여부
var regUseYn = "";    //등록버튼사용여부
var mdfUseYn = "";    //수정버튼사용여부
var delUseYn = "";    //삭제버튼사용여부
var mngUseYn = "";    //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    var dsCodeParam = app.lookup("dsCommParam");
    for (var i = 0; i < dsCodeParam.getRowCount(); i++) {
        if (dsCodeParam.getValue(i, "CMMNS_ID") == "ALTMNT_GROUP_PRD_CL_SE_CD") {
            dsCodeParam.setValue(i, "UNT_TASKWK_SE_CD", untTaskwk);
        }
    }
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            util.Control.redraw(app, "grpData");
            console.log("dsCtpvSe = ", app.lookup("dsCtpvSe").getRowDataRanged());
            app.lookup("ipb3").focus();
        }
    });
    util.Submit.send(app, "subSggList", function(pbSuccess) {
        if (pbSuccess) {
        }
    });
}

/**
 * 상세 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDetail(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDetail", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                
                util.Control.redraw(app, "grpData");
            }
            fn_cmb6SelectBoxReDraw();
        }
        // 서비스 실행사업 목록조회 함수호출
        doList();
    });
}

/**
 * 데이터 저장
 */
function doSave(sType) {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            if (sType != "DELETE") {
                util.Msg.alert(app, "INF-M000", "저장 되었습니다!");
                
                // 저장 후 재조회를 위한 서비스사업번호((BZ))를 반환받는다.
                vsSrvcBizSeCd = app.lookup("subSave").getMetadata("SRVC_BIZ_NO");
//                console.log("저장 후 재조회용 서비스사업번호 = " + vsSrvcBizSeCd);
                util.DataMap.setValue(app, "dmSearch", "SRVC_BIZ_NO", vsSrvcBizSeCd);
                
                // 재조회
                doDetail("save");
                
                // 저장 및 재조회 완료 후 조회상태 변경
                fn_setDtlCrud("READ");
            } else {
                util.Msg.alert(app, "INF-M000", "삭제 되었습니다.", function() {
                    if (typeof rtnVal == "function") {
                        rtnVal();
                    }
                    
                    /** @type cpr.controls.MDIFolder */
                    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
                    var appId = app.id;
                    if (appId.indexOf("$") > -1) {
                        appId = appId.substring(0, appId.lastIndexOf("$"));
                    }
                    
                    var vcFindItem = mdiCn.findItemWithAppID(appId);
                    mdiCn.close(vcFindItem);
                });
            }
            
        } else {
            
            //            util.Msg.alert(app, "INF-M000", "저장 실패!");
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
    console.log(psType);
    
    fn_callCommCd(); // 공통코드 조회  (subOnload 호출)
    
    if (psType == "READ") {
        
        msCrudType = "READ";
        
        app.lookup("dsDetail").clear(); // 상세정보
        
        util.Control.setReadOnly(app, true, ["grpData"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]); // 저장, 삭제, 취소
        if(mdfUseYn == 'Y') util.Control.setVisible(app, true, ["btnUpdate"]); // 수정
        if(delUseYn == 'Y') util.Control.setVisible(app, true, ["btnDelete"]); // 삭제
    } else {
        
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            var dsServiceSubList = app.lookup("dsServiceSubList");
            var nRow = dsServiceSubList.insertRow(0);
            
            // 데이터셋 클리어
            app.lookup("dsDetail").clear(); // 상세정보
            app.lookup("dsServiceSubList").clear(); // 서비스실행사업목록
            app.lookup("dsDetail").addRow();
            util.Control.setValue(app, "dti3", vsYear);
            app.lookup("dsDetail").setValue(0, "USE_YN", "Y");
            dsServiceSubList.setValue(0, "REQSTD_INDCT_YN", "N");
            
            if(regUseYn == 'Y') util.Control.setVisible(app, true, ["btnSave"]); // 저장, 목록, 닫기
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnRestore"]); // 수정, 삭제, 취소
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            util.Control.setReadOnly(app, false, ["grpData"]);
            
            if(mdfUseYn == 'Y') util.Control.setVisible(app, true, ["btnSave", "btnRestore"]); // 저장, 취소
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
            
        }
    });
}

/** 시작일보다 빠른일자인경우 날자범위 확인
 * @param {String} startVal
 * @param {String} endVal
 */
function isDateBetweenChk(startVal, endVal) {
    
    /* YOO.CHI.HOON 2023-01-26 신청일자 날짜범위체크*/
    var startDateVal = ValueUtil.fixNumber(startVal);
    var endDateVal   = ValueUtil.fixNumber(endVal);

    var isBetweenVal = startDateVal - endDateVal;
    
    /* retrn + 시작범위보다 아래*/
    return isBetweenVal;
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    if (untTaskwk == "U07" || untTaskwk == "U08") {
        
        util.Grid.showColumn(app, "grdList", "APLY_BGNG_YMD");
        util.Grid.showColumn(app, "grdList", "APLY_END_YMD");
        util.Grid.showColumn(app, "grdList", "REQSTD_INDCT_YN");
        util.Grid.showColumn(app, "grdList", "NTCN_YMD1");
        util.Grid.showColumn(app, "grdList", "NTCN_YMD2");
    }
    
    if (untTaskwk == "U07") {
        util.Grid.showColumn(app, "grdList", "ALTMNT_GROUP_LCLAS_SE_CD");
        util.Control.setVisible(app, true, ["opt6", "cmb3"]);
    }
    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if(e.property == "btnUseYn"){
        inqUseYn = e.newValue["INQ_BUTTON_USE_YN"];         //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
        dtlUseYn = e.newValue["DTL_INQ_BUTTON_USE_YN"];     //상세조회버튼사용여부
        mngUseYn = e.newValue["MNG_BUTTON_USE_YN"];       //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다      
        regUseYn = e.newValue["REG_BUTTON_USE_YN"];         //등록버튼사용여부
        mdfUseYn = e.newValue["MDFCN_BUTTON_USE_YN"];       //수정버튼사용여부
        delUseYn = e.newValue["DEL_BUTTON_USE_YN"];         //삭제버튼사용여부
        
        console.log(e.newValue);
    }     
    
    if (e.property == "type") {
        
        if (e.newValue == "READ") {
            
            msCrudType = "READ";
            
        } else if (e.newValue == "CREATE") {
            
            msCrudType = "CREATE";

        }
    } else if (e.property == "data") {
        
        msCrudType = "READ";        
        
        app.lookup("dsDetail").build([e.newValue]);
        app.lookup("dsDetail").getRowDataRanged();
        var vcSrvcBizNo = app.lookup("dsDetail").getValue(0, "SRVC_BIZ_NO");
        app.lookup("dmSearch").setValue("SRVC_BIZ_NO", vcSrvcBizNo);
        
        doDetail();
    } else if (e.property == "rtnVal") {
        if (e.newValue) {
            rtnVal = e.newValue;
        }
    }

    fn_setDtlCrud(msCrudType);
    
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
    app.lookup("dsServiceSubList").revert();
    app.lookup("dsDetail").revert();
    
    fn_setDtlCrud("READ");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    
    var btnSave = e.control;
    
    // 프리폼 필수값 유효성 체크 (저장 confirm 전에 체크)
    if (!util.validate(app, "grp2")) return false; // 서비스사업정보
    if (!util.validate(app, "grdList")) return false;    
    
    var rowIdx = app.lookup("grdList").getSelectedRowIndex();
    
    //사업연도
    var srvcYn = app.lookup("dti3").value;
    var endYn = app.lookup("dsDetail").getValue(0, "BIZ_END_YMD").substring(0, 4);
    var strYn = app.lookup("dsDetail").getValue(0, "BIZ_BGNG_YMD").substring(0, 4);
    
    var voDataSet = app.lookup("dsServiceSubList");
    var rowCnt    = voDataSet.getRowCount();
    var duplCnt   = 0;
    
    /* 2023.08.07 실행사업분류 필수로 변경 */
    for(var i = 0; i < rowCnt; i++){
        var excnBizSe = voDataSet.getValue(i, "EXCN_BIZ_CL_SE_CD");
        if(voDataSet.getRowState(i) != cpr.data.tabledata.RowState.DELETED ){
            if(ValueUtil.isNull(excnBizSe)){
                var eRow = i+1;
                var eMsg = eRow + "행의 실행사업분류를 선택해주세요.";
                util.Msg.alert(app, eMsg);
                return false;
            }
        }
    }
    
    /* 신청일자 신청종료일자 validation 추가*/
    if (untTaskwk == "U07" || untTaskwk == "U08") {
        if(rowCnt > 0){
            for(var idx = 0; idx < rowCnt; idx++){
                
                var startVal = voDataSet.getRowData(idx).APLY_BGNG_YMD;
                var endVal   = voDataSet.getRowData(idx).APLY_END_YMD;
                
                if(isDateBetweenChk(startVal,endVal) >= 1){
                    duplCnt ++;
                    break;           
                }
            }
            if (duplCnt > 0){
                var psTitle = '신청일자';
                var psMsgId = '서비스실행사업 목록의 ' + (idx+1) +  '번째 데이터에서\n신청일자보다 종료일자가 작습니다.';
                
                util.Msg.alert(app, psMsgId, null, function(){
                }, psTitle);
                return false;          
            }
        }
    }    
    
    var voDataSet1 = app.lookup("dsServiceSubList");
    var voSrvcExcnBizNm = voDataSet1.getColumnData("SRVC_EXCN_BIZ_NM");
    
    for (var i = 0; i < voSrvcExcnBizNm.length; i++) {
        var dupChkCnt = 0;
        for (var j = 0; j < voSrvcExcnBizNm.length; j++) {
            
            if (voSrvcExcnBizNm[i] == voSrvcExcnBizNm[j]) dupChkCnt++;
        }
        if (dupChkCnt > 1) {
            break;
        }
    }
    if (dupChkCnt > 1) {
        var psMsgId = "동일한 서비스실행사업이 이미 등록되어있습니다.\n확인 후 다시 선택바랍니다.";
        var psTitle = "서비스실행사업 중복오류";
        util.Msg.alert(app, psMsgId, null, function() {
            util.Control.setFocus(app, "ipb_SRVC_EXCN_BIZ_NM");
        }, psTitle);
        return false;
    }
    
    // 미지원, 삭제 확인 추가
    var bFlag = true;
    var sMsg = "";
    
    var comList = AppUtil.getComponentList(app, "grpData", "combobox");
    for (var i = 0; i < comList.length; i++) {
        var comObj = comList[i];
        var sText = comObj.text;
        
        if (sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
            bFlag = false;
            
            var sFiledLabel = comObj.fieldLabel;
            
            if (ValueUtil.isNull(sMsg)) {
                sMsg = sFiledLabel + "을(를) 확인해 주세요.";
                
            } else {
                sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
            }
        }
        
    }
    if (!bFlag) {
        util.Msg.alert(app, sMsg);
        return false;
    }
    
    util.Msg.confirm(app, "CRM-M001", null, function() {
        
        // 저장 하시겠습니까?
        doSave("SAVE"); // 상세저장
    }, function() {
        
    }, "저장확인");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput1Search(e) {
    /** 
     * @type cpr.controls.SearchInput
     */
    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_005", "자원제공서비스 목록", 1024, 400, function(e) {
        //콜백함수
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            util.Grid.setCellValue(app, "grdList", "PVSN_RESRCE_NM", voReturnVal["PVSN_RESRCE_NM"]);
        }
        
    });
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
    var vnSetRowIdx = util.Grid.getIndex(app, "grdList");
    var vsBgngYmd = util.DataSet.getValue(app, "dsDetail", 0, "BIZ_BGNG_YMD");
    var vsEndYmd = util.DataSet.getValue(app, "dsDetail", 0, "BIZ_END_YMD");
    
    // 행추가시 사업일자를 실행사업일자에 셋팅
    util.DataSet.setValue(app, "dsServiceSubList", vnSetRowIdx, "BIZ_BGNG_YMD", vsBgngYmd);
    util.DataSet.setValue(app, "dsServiceSubList", vnSetRowIdx, "BIZ_END_YMD", vsEndYmd);
    util.DataSet.setValue(app, "dsServiceSubList", vnSetRowIdx, "USE_YN", "Y");
    var dsExcnBizClSeCd = app.lookup("dsExcnBizClSeCd");
    if(dsExcnBizClSeCd.getRowCount() == 1){
        util.DataSet.setValue(app, "dsServiceSubList", vnSetRowIdx, "EXCN_BIZ_CL_SE_CD", dsExcnBizClSeCd.getValue(0, "CMMNS_CD_VALUE"));    
    }
    
    objDs.setValue(rowIdx, "REQSTD_INDCT_YN", "N");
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
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    var btnDelete = e.control;
    var dsServiceSubList = app.lookup("dsServiceSubList");
    if(dsServiceSubList.getRowCount() > 0){
        util.Msg.alert(app, "실행사업이 등록된 경우\n서비스사업을 삭제 할 수 없습니다.", null, function(){
            }, "서비스사업");
            return false;
    }
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        var voDsDetail = app.lookup("dsDetail");
        voDsDetail.deleteRow(0);
        
        // 저장
        doSave("DELETE");
    });
    //onBtnCloseClick(); // 삭제 후 닫기
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e){
    var cmb5 = e.control;
    var cmb5 = e.control;
    var cmb6 = app.lookup("cmb6"); // 시군구
    var cmb = app.lookup("cmb5");
    // cmb.value;
    // var i = app.lookup("grdList").getSelectedRowIndex();
    var dsDetail = app.lookup("dsDetail");
    dsDetail.setValue(0, "CTPV_SE_CD", cmb.value);
    cmb6.value = "";
    fn_cmb6SelectBoxReDraw();
}

function fn_cmb6SelectBoxReDraw() {
    var dsSgg = app.lookup("dsOrgRegionSgg"); //원본
    var dsOrgRegion = app.lookup("dsOrgRegion"); // 사용할 dsSet
    var dsDetail = app.lookup("dsDetail");
    var ctpvSeCd = app.lookup("dsDetail").getValue(0, "CTPV_SE_CD");
    var sggCd = app.lookup("dsDetail").getValue(0, "SGG_CD");
    dsOrgRegion.clear();
    var ctpvCd = sggCd.substring(0,2);
    var arrTmp = new Array();
    if (ValueUtil.isNull(ctpvSeCd)) { // 기존 데이터 예외 처리용. 로직
        for (var i=0; i < dsSgg.getRowCount(); i++) {
            if (dsSgg.getValue(i, "SGG_CD") == sggCd)  {
                var newRowData = {
                    "SGG_CD" : dsSgg.getValue(i, "SGG_CD"),
                    "SGG_NM" : dsSgg.getValue(i, "SGG_NM"),
                    "CTPV_NM" : dsSgg.getValue(i, "CTPV_NM")
                }
                
                dsOrgRegion.pushRowData(newRowData);
                dsOrgRegion.commit();
                
                dsDetail.setValue(0, "SGG_CD", sggCd);
                var ctpvCd = sggCd.substring(0,2);
                dsDetail.setValue(0, "CTPV_SE_CD", ctpvCd);
            }
        }                
    } else {
        for (var i=0; i < dsSgg.getRowCount(); i++) {
            if (dsSgg.getValue(i, "CTPV_SE_CD") == ctpvSeCd)  {
                var newRowData = {
                    "SGG_CD" : dsSgg.getValue(i, "SGG_CD"),
                    "SGG_NM" : dsSgg.getValue(i, "SGG_NM"),
                    "CTPV_NM" : dsSgg.getValue(i, "CTPV_NM")
                }
                
                dsOrgRegion.pushRowData(newRowData);
                dsOrgRegion.commit();
            }
        }
        
    }
    
    app.lookup("grp2").redraw();   
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb8SelectionChange(e){
    var grdList = app.lookup("grdList");
    var nRow = grdList.getSelectedRowIndex();
    var dsServiceSubList = app.lookup("dsServiceSubList");
    dsServiceSubList.setValue(nRow, "SGG_CD", "");
    dsServiceSubList.setValue(nRow, "INST_NO_CN", "");
    dsServiceSubList.setValue(nRow, "INST_NO_NM", "");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb9SelectionChange(e){
    var grdList = app.lookup("grdList");
    var nRow = grdList.getSelectedRowIndex();
    var dsServiceSubList = app.lookup("dsServiceSubList");
    dsServiceSubList.setValue(nRow, "INST_NO_CN", "");
    dsServiceSubList.setValue(nRow, "INST_NO_NM", "");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var grdList = app.lookup("grdList");
    var nRow = grdList.getSelectedRowIndex();
    var dsServiceSubList = app.lookup("dsServiceSubList");
    var instNoCn = dsServiceSubList.getValue(nRow, "INST_NO_CN");
    var voInitValue = {"INST_NO_CN" : instNoCn};
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationMulti", "기관검색", 1200, 700, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            dsServiceSubList.setValue(nRow, "INST_NO_CN", voReturnVal.getValue("INST_NOS"));
            dsServiceSubList.setValue(nRow, "INST_NO_NM", voReturnVal.getValue("INST_NMS"));
            dsServiceSubList.setValue(nRow, "CTPV_CD"   , "");
            dsServiceSubList.setValue(nRow, "SGG_CD"    , "");
        }
        
        util.Control.redraw(app, "grdList");
    }, voInitValue);
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){
    var grdList = app.lookup("grdList");
    var nRow = grdList.getSelectedRowIndex();
    var dsServiceSubList = app.lookup("dsServiceSubList");
    dsServiceSubList.setValue(nRow, "INST_NO_CN", "");
    dsServiceSubList.setValue(nRow, "INST_NO_NM", "");
}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
//function onCmb8BeforeSelectionChange(e){
//    var grdList = app.lookup("grdList");
//    var nRow = grdList.getSelectedRowIndex();
//    if(!ValueUtil.isNull(app.lookup("dsServiceSubList").getValue(nRow, "INST_NO_CN"))){
//        var msg = "시도/시군구 수정 시 선택하신 기관 목록이 초기화 됩니다.\n";
//        msg += "계속 진행 하시겠습니까?" 
//        util.Msg.confirm(app, msg, null, orgReset(nRow), e.preventDefault() );
//    }
//}

/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
//function onCmb9BeforeSelectionChange(e){
//    var grdList = app.lookup("grdList");
//    var nRow = grdList.getSelectedRowIndex();
//    if(!ValueUtil.isNull(app.lookup("dsServiceSubList").getValue(nRow, "INST_NO_CN"))){
//        var msg = "시도/시군구 수정 시 선택하신 기관 목록이 초기화 됩니다.\n";
//        msg += "계속 진행 하시겠습니까?" 
//        util.Msg.confirm(app, msg, null, orgReset(nRow), e.preventDefault() );
//    }
//}

//  //기관 초기화
//function orgReset(row){
//    var dsServiceSubList = app.lookup("dsServiceSubList");
//    dsServiceSubList.setValue(row, "INST_NO_CN", "");
//    dsServiceSubList.setValue(row, "INST_NO_NM", "");
//    util.Control.redraw(app, "grdList");
//}