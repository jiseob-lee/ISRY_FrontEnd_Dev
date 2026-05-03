/************************************************
 * @파일명 : 스크롤 프레임.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 6. 오후 2:39:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-28
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            //첨부 파일 조회
            app.lookup("cmnsinglefileupload").getFiles();
            
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                setCrud("READ");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * Validate check
 */
function checkValidate(){

    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    // Grid 변경X, FreeForm 변경 여부

//    if (!util.Grid.isModified(app, "grdList")) {
//        if (!util.FreeForm.isModified(app, "grpIncdnt", "MSG")) return false;     
//    }
//     
//    //FreeForm 변경X, Grid 변경 여부
//    if (!util.FreeForm.isModified(app, "grpIncdnt")) { 
//        if (!util.Grid.isModified(app, "grdList", "MSG")) return false;    
//    }
    
    // 프리폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpIncdnt")) return false;
    
    //사건발생일자 > 발생보고일자
    var ocrnYmd = util.DataSet.getValue(app, "dsList", 0, "INCDNT_OCRN_YMD");
    var rptYmd = util.DataSet.getValue(app, "dsList", 0, "OCRN_RPT_YMD");
    
    if (ocrnYmd > rptYmd) {
        util.Msg.alert(app, "사건발생일자는 발생보고일자 보다 클 수 없습니다.");
        return false;
    }
    
    // 그리드 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    
    //참석자 목록
    // 지원대상자는 필수값이 아니므로 알림 삭제 요청 확인 
//    if (app.lookup("grdList").getRowCount() <= 0) {
//        util.Msg.alert(app, "지원대상자를 등록해주세요.");
//        return false;
//    }
    
    return true;
}


/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 * 관할정보 화면표출
 */
function doDisplayUserInfo(){
    
    var toDate = moment().format("YYYYMMDD");
        
    util.Control.setValue(app, "dtiOcrnYmd", toDate);
    util.Control.setValue(app, "dtiRptYmd", toDate);

    // 세션정보 화면에 표출
    util.Control.setValue(app, "optPicNm", util.Auth.getUserInfo(app, "USER_NM")); //담당자명
    util.Control.setValue(app, "cmnMblTelNo", util.Auth.getUserInfo(app, "MOBILE")); //휴대전화번호
    util.Control.setValue(app, "cmnPicTelno", util.Auth.getUserInfo(app, "WRD_TELNO")); //사무실전화번호
    
    util.Control.setValue(app, "optEmlAddr", util.Auth.getUserInfo(app, "EMAIL")); //이메일주소

    util.Control.setValue(app, "optCtpvNm", util.Auth.getUserInfo(app, "SIDO_NM")); //시도명
    util.Control.setValue(app, "optSggNm", util.Auth.getUserInfo(app, "SIGUNGU_NM")); //시군구명
    
    util.DataSet.setValue(app, "dsList", 0, "PIC_NO", util.Auth.getUserInfo(app, "ENFSN_NO")); //담당자번호
    util.DataSet.setValue(app, "dsList", 0, "INST_NO", util.Auth.getUserInfo(app, "INST_NO")); //기관번호
    
}

/**
 * Primary key 값  구하기
 * @param 
 */
function doKey(){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subKey", function(pbSuccess){
        if(pbSuccess) {
            
            var emrgCntrmsIncdntNo = util.DataMap.getValue(app, 'dmKey', "EMRG_CNTRMS_INCDNT_NO");
            
            util.DataSet.setValue(app, "dsList", 0, "EMRG_CNTRMS_INCDNT_NO", emrgCntrmsIncdntNo);
            util.DataMap.setValue(app, "dmListParam", "EMRG_CNTRMS_INCDNT_NO", emrgCntrmsIncdntNo);
                        
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setCrud(psType){
    
    if(psType == "CREATE"){
        app.lookup("dsList").addRowData({
        });
        
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose"]);  //저장, 닫기
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]); //수정, 삭제, 취소
        util.Control.setReadOnly(app, false, "grpData");
        
        util.DataSet.setValue(app, "dsList", 0, "EMRG_CNTRMS_INCDNT_NO", ""); //긴급대응사건번호
        
    } else if(psType == "READ"){
        util.Control.setVisible(app, true,  ["btnDtlRevise", "btnDtlDelete", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel", "btnDtlList", "comGridBtn"]);
        util.Control.setReadOnly(app, true, "grpData");
        //util.Control.setReadOnly(app, true, "comGridBtn");

    } else if(psType == "UPDATE") {
        util.Control.setVisible(app, true,  ["btnDtlSave", "btnDtlClose", "comGridBtn"]);
        util.Control.setVisible(app, false, ["btnDtlRevise", "btnDtlDelete", "btnDtlCancel", "btnDtlList"]);
        util.Control.setReadOnly(app, false, "grpData");
        //util.Control.setReadOnly(app, false, "comGridBtn");
    }
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, "btnDtlSave", "btnDtlRevise", "btnDtlDelete");
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
        
    var voInitValue = app.getHostProperty("initValue");
    var crudType = voInitValue["type"];
    var rowData = voInitValue["data"];
    
    app.lookup("dsList").clearData();

    if (voInitValue["type"]){
        setCrud(crudType);
    }

    util.Submit.send(app, 'subOnLoad', function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            
            var emrgLclas = app.lookup("cmbEmrgLclas");  //긴급대응사건대분류구분코드
            emrgLclas.value = "";

            var emrgMfsfc = app.lookup("cmbEmrgMfsfc");  //긴급대응사건중분류구분코드
            emrgMfsfc.value = "";
            
            var emrgSclas = app.lookup("cmbEmrgSclas");  //긴급대응사건소분류구분코드
            emrgSclas.value = "";

            var dsEmrgMlsfc = app.lookup("dsEmrgMlsfc");
            dsEmrgMlsfc.clearFilter();
            
            var dsEmrgSclas = app.lookup("dsEmrgSclas");
            dsEmrgSclas.clearFilter();

            if (crudType == "READ") {
                util.DataMap.setValue(app, "dmListParam", "EMRG_CNTRMS_INCDNT_NO", rowData["EMRG_CNTRMS_INCDNT_NO"]);
                doList();
            } else {
                dsEmrgMlsfc.setFilter("CMMNS_CD_VALUE == ''");
                dsEmrgSclas.setFilter("CMMNS_CD_VALUE == ''");
                doDisplayUserInfo();  //관할정보 화면표출
                doKey();  //key값가져오기 
            }
            
            util.Control.redraw(app, "grpData");
            
            var cmbEmrgLclas = app.lookup("cmbEmrgLclas");
            cmbEmrgLclas.focus();
        
        }
    });
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlRevise = e.control;
    
    setCrud("UPDATE");
    
    var cmbEmrgLclas = app.lookup("cmbEmrgLclas");
    cmbEmrgLclas.focus();
    
}


/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlSave = e.control;
    var vcFileUpload = app.lookup("cmnsinglefileupload");
    
    if (!checkValidate()) {
        return false;
    }
        
    //TODO 변경된 파일처리 구조 개발후 적용 파일 및 데이터 저장
    vcFileUpload.send(doSave);
    
    //doSave();
}


/*
 * "삭제" 버튼(btnDtlDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlDeleteClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlDelete = e.control;
    
    var dsList = app.lookup("dsList");
    
    if (!ValueUtil.isNull(dsList.getValue(0, "EMRG_CNTRMS_ACTN_NO"))) {
        util.Msg.alert(app, "긴급대응조치보고 데이터가 있어 삭제 할 수 없습니다.");
        return true;
    }
    
    util.Msg.confirm(app, "삭제 하시겠습니까?", null, function() {
        
        util.Submit.send(app, "subDelete", function(pbSuccess) {
            if (pbSuccess) {
                //util.Control.redraw(app, "grp1");
                //util.Msg.notify(app, "INF-M005");
                 
                //util.Msg.alert(app, "삭제 되었습니다.");
                app.close();
            }
        });
    }); 
    
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnDtlClose = e.control;
    
    app.close();
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbEmrgLclasSelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbEmrgLclas = e.control;
    
    var dsEmrgMlsfc = app.lookup("dsEmrgMlsfc");
    dsEmrgMlsfc.clearFilter();
    
    if (!ValueUtil.isNull(cmbEmrgLclas.value)) {
       var filterValue = cmbEmrgLclas.value;
       dsEmrgMlsfc.setFilter("CMMNS_CD_VALUE ^= '" + filterValue + "'");     
    } else {
       dsEmrgMlsfc.setFilter("CMMNS_CD_VALUE == ''");     
        
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbEmrgMfsfcSelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbEmrgMfsfc = e.control;

    var dsEmrgSclas = app.lookup("dsEmrgSclas");
    dsEmrgSclas.clearFilter();

    if (!ValueUtil.isNull(cmbEmrgMfsfc.value)) {
       var filterValue = cmbEmrgMfsfc.value;
       dsEmrgSclas.setFilter("CMMNS_CD_VALUE ^= '" + filterValue + "'");     
    } else {
       dsEmrgSclas.setFilter("CMMNS_CD_VALUE == ''");     
    }
    
}


/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComGridBtnInsert(/* cpr.events.CUIEvent */ e){
    /** 
     * @type udc.com.comBtnGrid
     */
    var comGridBtn = e.control;
    
    var currentIndex = util.Grid.getIndex(app, "grdList");
    
    var emrgCntrmsIncdntNo = util.DataSet.getValue(app, "dsList", 0, "EMRG_CNTRMS_INCDNT_NO");
    
    util.DataSet.setValue(app, "dsDtlList", currentIndex, "EMRG_CNTRMS_INCDNT_NO", emrgCntrmsIncdntNo);
    
}


/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipbTrprNmSearch(e){

    var sipbTrprNm = e.control;

    var rowIndex = app.lookup("grdList").getSelectedRowIndex();
    
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/caseTrprInfoInqPop", "사례대상자 정보 조회", 1200, 600, function(e) {
    
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        var dsDtlList = app.lookup("dsDtlList");
        
        if(!ValueUtil.isNull(voReturnVal)){
            for(var i=0; i<voReturnVal.length; i++) {
                for(var j=0; j<dsDtlList.getRowCount(); j++) {
                    var sCaseMngNo    = dsDtlList.getValue(j, "CASE_MNG_NO");
                        var sCaseMngOdrno = dsDtlList.getValue(j, "CASE_MNG_ODRNO");

                        if(sCaseMngNo    == voReturnVal[i]["CASE_MNG_NO"] &&
                           sCaseMngOdrno == voReturnVal[i]["CASE_MNG_ODRNO"]) {
                            util.Msg.alert(app, "해당 사례대상자가 존재합니다.\n다시 선택해주십시요.");
                            return;
                        }
                }
                var cnt = -1;
                if(i == 0) {
                    cnt = rowIndex;
                } else {
                    app.lookup("dsDtlList").addRow();
                    var cnt = util.Grid.getRowCount(app, "grdList")-1;
                }
                
                
                dsDtlList.setValue(cnt, "EMRG_CNTRMS_INCDNT_NO"     , app.lookup("dmListParam").getValue("EMRG_CNTRMS_INCDNT_NO"));//대상자번호
                dsDtlList.setValue(cnt, "TRPR_INFO_NO"     , voReturnVal[i]["TRPR_INFO_NO"]);//대상자번호
                // alert(voReturnVal["TRPR_INFO_NO"]);
            
                dsDtlList.setValue(cnt, "TRPR_NM"    , voReturnVal[i]["TRPR_NM"]);//대상자명
                dsDtlList.setValue(cnt, "SXDC_SE_CD"       , voReturnVal[i]["SXDC_SE_CD"]);//성별
                dsDtlList.setValue(cnt, "TRPR_BRTH_YMD"    , voReturnVal[i]["TRPR_BRTH_YMD"]);//생년월일                    
                
                dsDtlList.setValue(cnt, "CASE_MNG_NO"    , voReturnVal[i]["CASE_MNG_NO"]);//사례관리번호                    
                dsDtlList.setValue(cnt, "CASE_MNG_ODRNO"    , voReturnVal[i]["CASE_MNG_ODRNO"]);//사례관리차수                    
                dsDtlList.setValue(cnt, "CASE_BGNG_YMD"    , voReturnVal[i]["CASE_BGNG_YMD"]);//사례시작일자                    
                dsDtlList.setValue(cnt, "CASE_TRMN_YMD"    , voReturnVal[i]["CASE_TRMN_YMD"]);//사례종결일자                
                dsDtlList.setValue(cnt, "CASE_PRGRS_STTS_TYPE_SE_CD"    , voReturnVal[i]["CASE_PRGRS_STTS_TYPE_SE_CD"]);//사례진행상태유형구분코드                    
                dsDtlList.setValue(cnt, "CASE_PIC_NM"    , voReturnVal[i]["CASE_PIC_NM"]);//사례담당자명
                dsDtlList.setValue(cnt, "PIC_INST_NM"    , voReturnVal[i]["PIC_INST_NM"]);//담당자기관번호
            }
//            if (duplicateTrptInfo(voReturnVal["TRPR_INFO_NO"])){
//                util.Msg.alert(app, "등록된 대상자가 있습니다.");
//                return true;                
//            }

            
            
            
            util.Control.redraw(app, "grpData");
        } 
    
    });
    
}


/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function duplicateTrptInfo(psTrprInfo){
    
    var dsDtlList = app.lookup("dsDtlList");
    
    var findRow = dsDtlList.findFirstRow("TRPR_INFO_NO == '" + psTrprInfo + "'");
    
    if (findRow != null) {
        return true;
    } else {
        return false;
    }

}

