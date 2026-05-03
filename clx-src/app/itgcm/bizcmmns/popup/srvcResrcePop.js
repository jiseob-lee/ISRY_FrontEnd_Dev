/************************************************
 * @파일명 : srvcResrcePop.js
 * @프로그램명 :  
 * @작성자 : Kwon.Min.Seo
 * @작성일자: 2022. 5. 17. 오후 12:44:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsSysMenuNo    = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat); // 오늘일자
var vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsSysMonth     = moment(vdTodayDate).format("YYYYMM");              // 당월
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY");     // 올해연도(YYYY)

var userId         = util.Auth.getUserInfo(app, "USER_ID");         // 사용자ID
var userNm         = util.Auth.getUserInfo(app, "USER_NM");         // 사용자명
var userContacts   = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록

var untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", ""); // 단위업무
var untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");       // 단위업무

var grTrgtSrvcYn  = null; //집단대상서비스여부

var sInstNo = util.Auth.getUserInfo(app, "INST_NO");
var sInstNm = util.Auth.getUserInfo(app, "INST_NM");

//=================================================================================
// [Function]
//================================================================================= 	
/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){

        if(pbSuccess) {
            if(psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                rowCntCheck(); // 검색 후 그리드 목록 1개 일시 검색된 row 호출 페이지로 return 후 창 닫기
            }
        }
    });
}

/**
 *  검색 데이터 조회 후 리턴행 1개일시 해당 1개 로우데이터값 호출화면으로 return 후 팝업창 닫기
 */
function rowCntCheck(){

    var rowCnt          = util.Grid.getRowCount(app, "srvcResrceList");        // 그리드의 로우 갯수 반환 
    var rowIdx          = util.Grid.getIndex(app, "srvcResrceList");           // 그리드의 현재 선택된 행의 인덱스(Index)
    var selectRowData   = util.Grid.getDataRow(app, "srvcResrceList", rowIdx); // rowIdx의 GridRow객체를 반환

    // 그리도 검색 후 선택된 데이터 1개일시 해당로우 데이터값 호출화면으로 return    
    if(rowCnt == 1){
//        app.close(selectRowData);

    // 검색 데이터가 없을시 안내 Alert     
    } else if (rowCnt == 0) {
//        util.Msg.alert(app, "검색된 데이터가 없습니다.", null, null, "서비스 목록", null);
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    var voDsMap     = app.lookup("dmSearch");

    if(voInitValue){
//        voDsMap.setValue("SRVC_YR"                , voInitValue["SRVC_YR"]);                 // 서비스연도
        voDsMap.setValue("PVSN_RESRCE_NM"         , voInitValue["PVSN_RESRCE_NM"]);          // 자원제공서비스명
        voDsMap.setValue("RSFR_INST_NM"           , voInitValue["RSFR_INST_NM"]);            // 자원제공주체명
        voDsMap.setValue("RSFR_INST_NO"           , voInitValue["RSFR_INST_NO"]);            // 자원제공주체번호
        voDsMap.setValue("SRVC_RESRCE_LCLAS_SE_CD", voInitValue["SRVC_RESRCE_LCLAS_SE_CD"]); // 자원제공서비스대분류구분코드
        voDsMap.setValue("SRVC_RESRCE_MLSFC_SE_CD", voInitValue["SRVC_RESRCE_MLSFC_SE_CD"]); // 자원제공서비스중분류구분코드
        voDsMap.setValue("SRVC_RESRCE_SCLAS_SE_CD", voInitValue["SRVC_RESRCE_SCLAS_SE_CD"]); // 자원제공서비스소분류구분코드
        voDsMap.setValue("SRVC_RESRCE_DTL_SE_CD"  , voInitValue["SRVC_RESRCE_DTL_SE_CD"]);   // 자원제공서비스상세구분코드
        voDsMap.setValue("RESRCE_NO"              , voInitValue["RESRCE_NO"]);               // 자원번호
        voDsMap.setValue("GR_TRGT_SRVC_YN"        , voInitValue["GR_TRGT_SRVC_YN"]);         // 집단대상서비스여부

        grTrgtSrvcYn = voInitValue["GR_TRGT_SRVC_YN"];

        util.Control.redraw(app, "grpSearch");
    }

    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    
    checkCbxValue();
    // alert(voInitValue["SRVC_EXCN_BIZ_CHC_PSBLTY_YN"]);
    if("N" == voInitValue["SRVC_EXCN_BIZ_CHC_PSBLTY_YN"]) {
        util.Grid.hideColumn(app, "srvcResrceList", "SRVC_EXCN_BIZ_NM");
    }
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        // 화면 목록 호출
        doList();
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(/* cpr.events.CMouseEvent */ e){

    var btnSave = e.control;

    var vnRowIdx  = util.Grid.getIndex(app, "srvcResrceList");    
    var voRowData = util.Grid.getDataRow(app, "srvcResrceList", vnRowIdx).getRowData();

    app.close(voRowData);
}

/*
 * "취소" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    
    var btnClose = e.control;

    app.close();
}

/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){

    var vnRowIdx  = util.Grid.getIndex(app, "srvcResrceList");    
    var voRowData = util.Grid.getDataRow(app, "srvcResrceList", vnRowIdx).getRowData();

    if (voRowData["APRV_STTS_SE_CD"] == 1 || voRowData["APRV_STTS_SE_CD"] == '1') {
        util.Msg.alert(app, "현재 승인요청 상태입니다.\n확인 후 다시 선택 바랍니다.", null, function() {

        }, "승인상태");
        return false;
    }

    app.close(voRowData);
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    
    var btn2 = e.control;
    
    app.close();
}

/*
 * "전체목록" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){

    util.openMainMenu(app, "app/itgcm/std/itgcm_sc_std_030", "자원제공서비스목록", function(e) {        
        app.close();
    });
}

/*
 * "자원제공서비스 조회" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){

    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcResrceClPop", "자원제공서비스 조회", 1024, 760, function(e) {
        
        //콜백함수
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e){

    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){

    var comBtnSearch1 = e.control;

    util.DataMap.reset(app, "dmSearch");
//    util.DataMap.setValue(app, "dmSearch", "SRVC_YR"         , vsCurrentYear);
    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", untTaskwk);
    util.DataMap.setValue(app, "dmSearch", "GR_TRGT_SRVC_YN" , grTrgtSrvcYn);
    
    var vcCmbDSvcLv2 = app.lookup("cmb_SRVC_RESRCE_MLSFC_SE_CD");
    var vcCmbDSvcLv3 = app.lookup("cmb_SRVC_RESRCE_SCLAS_SE_CD");
    var vcCmbDSvcLv4 = app.lookup("cmb_SRVC_RESRCE_DTL_SE_CD");

    vcCmbDSvcLv2.setFilter("value == ''");
    vcCmbDSvcLv3.setFilter("value == ''");
    vcCmbDSvcLv4.setFilter("value == ''");

    vcCmbDSvcLv2.enabled = false;    
    vcCmbDSvcLv3.enabled = false;    
    vcCmbDSvcLv4.enabled = false;    
    
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue("PIC_INST_NO", "sInstNo");
    voDsMap.setValue("PIC_INST_YN", "Y");
    app.lookup("cbx2").checked = true;
    
    voDsMap.setValue("RSFR_INST_NO", "");
    voDsMap.setValue("RSFR_INST_NM", "");
    voDsMap.setValue("RSFR_INST_YN", "N"); 
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDSvcLv1SelectionChange2(e){

    var cmbDSvcLv1 = e.control;
    
    var vaNewSelt = e.newSelection;
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
//    console.log("vsNewVal : " + vsNewVal);
    
    var vcCmbDSvcLv2 = app.lookup("cmb_SRVC_RESRCE_MLSFC_SE_CD");
    var vcCmbDSvcLv3 = app.lookup("cmb_SRVC_RESRCE_SCLAS_SE_CD");
    var vcCmbDSvcLv4 = app.lookup("cmb_SRVC_RESRCE_DTL_SE_CD");
    
    /*
     * TODO 공통코드에 부모값 존재시 상위코드로 데이터를 분류합니다.
     * 현재는 공통코드에 부모값이 존재하지 않기때문에 substring으로 분할하여 사용합니다.
     * 
     * putValue api는 데이터 변경이후 후속 이벤트를 발생시키지 않습니다.
     * setValue로 데이터 변경시 selection-change 이벤트가 발생됩니다.
     * 
     * 콤보박스의 filter 조건은 스크립트는 아래와 같이 적용하며
     * propertie창의 filterExp 속성값으로도 적용가능합니다.
     * 상세 화면은 스크립트로 적용하지 않고 filterExp로 적용했으니 참고바랍니다.
     * 권장사항은 filterExp에서 적용하는 방식입니다.(load, selection-change 에서 각각 걸어줄 필요가 없음)
     */
//    vcCmbDSvcLv2.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "'");
    /* 2022-12-20 /* 공통코드 미지원 필터(삭제, 미지원)*/
    vcCmbDSvcLv2.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "')");

    if (vcCmbDSvcLv2.getItems().length-1 > 0) {
        vcCmbDSvcLv2.enabled = true;
    } else {
        vcCmbDSvcLv2.enabled = false;
    }

    vcCmbDSvcLv3.enabled = false;
    vcCmbDSvcLv4.enabled = false;

    // 대분류 변경시 하위 콤보 초기화
    vcCmbDSvcLv2.putValue("");
    vcCmbDSvcLv3.putValue("");
    vcCmbDSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDSvcLv2SelectionChange2(e){
    
    var cmbDSvcLv2 = e.control;
    
    var vaNewSelt = e.newSelection;
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    var vcCmbDSvcLv3 = app.lookup("cmb_SRVC_RESRCE_SCLAS_SE_CD");
    var vcCmbDSvcLv4 = app.lookup("cmb_SRVC_RESRCE_DTL_SE_CD");
    
//    vcCmbDSvcLv3.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 4) =='" + vsNewVal + "'");
    /* 2022-12-20 /* 공통코드 미지원 필터(삭제, 미지원)*/
    vcCmbDSvcLv3.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('CMMNS_CD_VALUE').substring(0, 4) =='" + vsNewVal + "')");
    
    if (vcCmbDSvcLv3.getItems().length - 1 > 0) {
        vcCmbDSvcLv3.enabled = true;
    } else {
        vcCmbDSvcLv3.enabled = false;
    }    
    
    vcCmbDSvcLv3.putValue("");
    vcCmbDSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbDSvcLv3SelectionChange2(e){
    
    var cmbDSvcLv3 = e.control;
    
    var vaNewSelt = e.newSelection;
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal     = vaNewSelt[0].value;
    var vcCmbDSvcLv4 = app.lookup("cmb_SRVC_RESRCE_DTL_SE_CD");
    
//    vcCmbDSvcLv4.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 6) =='" + vsNewVal + "'");
    vcCmbDSvcLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('CMMNS_CD_VALUE').substring(0, 6) =='" + vsNewVal + "')");
    
    if (vcCmbDSvcLv4.getItems().length - 1 > 0) {
        vcCmbDSvcLv4.enabled = true;
    } else {
        vcCmbDSvcLv4.enabled = false;
    }     

    vcCmbDSvcLv4.putValue("");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onSrvcResrceListRowDblclick(e){

    var srvcResrceList = e.control;

    var vnRowIdx  = util.Grid.getIndex(app, "srvcResrceList");    
    var voRowData = util.Grid.getDataRow(app, "srvcResrceList", vnRowIdx).getRowData();

    if (voRowData["APRV_STTS_SE_CD"] == 1 || voRowData["APRV_STTS_SE_CD"] == '1') {

        util.Msg.alert(app, "현재 승인요청 상태입니다.\확인 후 다시 선택 바랍니다.", null, function(){
            
        }, "승인상태");
        return false;
    }

    app.close(voRowData);
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_RSFR_INST_NMClick(e){

    var sipb_RSFR_INST_NM = e.control;

    var voInitValue = { "INST_TYPE_SE_CD"       : ""
                       ,"LINK_UNT_TASKWK_SE_CD" : untTaskwkSeCd };

    //util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/ResrceOrganizationView", "자원제공주체 조회", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)) {
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("RSFR_INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
            dmSearch.setValue("RSFR_INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명

            util.Control.redraw(app, "grpSearch");
        }
    }, voInitValue);
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onBtnSearchSearch2();
    }
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(e){
    var cbx1 = e.control;
    
    checkCbxValue();
}

function checkCbxValue() {
    var cbx = app.lookup("cbx1");
    
    var voDsMap = app.lookup("dmSearch");
    var sipbInstNm = app.lookup("sipb_RSFR_INST_NM"); // 자원제공주체명 
    
    if (cbx.value) { //true
        voDsMap.setValue("RSFR_INST_NO", sInstNo);
        voDsMap.setValue("RSFR_INST_NM", sInstNm);
        voDsMap.setValue("RSFR_INST_YN", "Y");
        sipbInstNm.readOnly = true;
    } else {
        voDsMap.setValue("RSFR_INST_NO", "");
        voDsMap.setValue("RSFR_INST_NM", "");
        voDsMap.setValue("RSFR_INST_YN", "N");                
        sipbInstNm.readOnly = false;
    }
    
    app.lookup("grp2").redraw();
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx2ValueChange(e){
    var cbx2 = e.control;
    // dmSearch 에 디폴트 value Y로 설정 되어있음.
    var voDsMap = app.lookup("dmSearch");
    // var sipbInstNm = app.lookup("sipb_RSFR_INST_NM"); // 자원제공주체명 
    
    if (cbx2.value) { //true
        voDsMap.setValue("PIC_INST_NO", sInstNo);
        // voDsMap.setValue("RSFR_INST_NM", sInstNm);
        voDsMap.setValue("PIC_INST_YN", "Y");
        // sipbInstNm.readOnly = true;
    } else {
        voDsMap.setValue("PIC_INST_NO", "");
        // voDsMap.setValue("RSFR_INST_NM", "");
        voDsMap.setValue("PIC_INST_YN", "N");                
        // sipbInstNm.readOnly = false;
    }
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}


