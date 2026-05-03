/************************************************
 * @파일명 : caseInqList.js
 * @프로그램명 :  
 * @작성자 : You.Chi.Hoon
 * @작성일자: 2022. 5. 20. 오후 3:16:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)

var userId        = util.Auth.getUserInfo(app, "USER_ID");                                      // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                                      // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");                              // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무
var instType      = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD");  //기관유형

var inqButton     = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");        //조회버튼사용여부
var dtlInqButton  = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN");    //상세버튼사용여부
var regButton     = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");        //등록버튼사용여부
var mdfcnButton   = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");      //수정버튼사용여부
var delButton     = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");        //삭제버튼사용여부
var mngButton     = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");        //관리버튼사용여부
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
            var dsCaseInqList = app.lookup("dsCaseInqList");
            var grdList = app.lookup("grdList");
            for(var i = 0; i < dsCaseInqList.getRowCount(); i++){
                var sttsSeCd = dsCaseInqList.getValue(i, "CASE_PRGRS_STTS_SE_CD");
                var bEnable = false;
                if(sttsSeCd == "01" || sttsSeCd == "02" || sttsSeCd == "03"){
                    bEnable = true;
                }
                grdList.setCheckColumnEnabled(i, bEnable);
            }
            
            util.Control.redraw(app, "grpData");
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }

            util.Control.setFocus(app, "ipb2");
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
    // 버튼권한 처리
    //util.Auth.setBtnUseAuth(app, "btnInsert");
    
    // 2023-02-21 권한에 따른 버튼 visible 처리
    if(regButton != "Y"){ // 등록 권한 없음
        app.lookup("btnInsert").visible = false;
    }
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {

    //년,월,일 잘라서 가져오기(숫자만)
    var voDsMap = app.lookup("dmSearch");

    voDsMap.setValue("START_DATE"      , DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("END_DATE"        , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);

    util.Control.redraw(app, "grpSearch");

    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {        
        if (pbSuccess) {
            voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
            app.lookup("dsOutcCnM").setFilter("CMMNS_CD_VALUE == ''");
            app.lookup("dsOutcCnS").setFilter("CMMNS_CD_VALUE == ''");
            app.lookup("dsOccpClSe").setFilter("CMMNS_CD_VALUE == ''");
            
            var dsCasePrgrsSttsSeCd = app.lookup("dsCasePrgrsSttsSeCd");
            dsCasePrgrsSttsSeCd.setFilter("UP_CMMNS_CD_VALUE == '01'");
            doList();
        }
    });
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){

    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM", search)) return false;

    search();    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){

    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");

    // 2.검색조건 등록일자 값 셋팅 ( 현재날짜 기준 from 현재날짜 기준 2주전 to 현재날짜)
    var voDsMap = app.lookup("dmSearch");

    voDsMap.setValue("START_DATE"      , DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("END_DATE"        , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);

    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4. 이전검색 그리드 데이터셋 클리어
    //util.DataSet.clear(app, "dsCaseInqList");
    //app.lookup("comGridTitle").setAppProperty("rowCount", 0);
    
    app.lookup("ipb2").enabled = true;
    app.lookup("dsTrprList").clearData();
    util.Control.setFocus(app, "ipb2");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick( /* cpr.events.CGridMouseEvent */ e) {
    // 2023-02-21 권한에 따른 이벤트 처리
    if(dtlInqButton != "Y"){ // 상세보기 권한 없음
        util.Msg.alert(app, "상세보기 권한이 없습니다.");
        return;
    }
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    var vnRowData = grdList.getSelectedRow().getRowData();
    var arr = [];
    arr.push(vnRowData);
    
    var modyYn = "N"
    if(regButton == "Y" || mdfcnButton == "Y"){ // 등록 또는 수정 권한이 있으면 수정 가능
        modyYn = "Y";
    }
    var sttsSeCd = vnRowData["CASE_PRGRS_STTS_SE_CD"];
    if(sttsSeCd != "01" && sttsSeCd != "02" && sttsSeCd != "03"){ // 등록, 계획, 실행이 아니면 수정 불가
        modyYn = "N";
    }
    var initValue = {
        caseInqList : arr,
        "mdfcnButton" : modyYn // 수정권한
    }
    
    util.Dialog.open(app, "app/drmgs/case/caseOutcInsertPopup2", "성과일괄등록", 940, 760
    , function(e){
        doList();
    }, initValue);    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){

//    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {
//
//        var dialog      = e.control;
//        var voReturnVal = dialog.returnValue;
//
//        if(!ValueUtil.isNull(voReturnVal)){
//            var dmSearch = app.lookup("dmSearch");
//            dmSearch.setValue("INST_NO", voReturnVal["INST_NO"]);   //담당기관번호
//            dmSearch.setValue("INST_NM", voReturnVal["INST_NM"]);   //담당기관명
//
//            util.Control.redraw(app, "grpSearch");
//        }
//    });
    var comSearchInput1 = e.control;
    
    var initValue = {
        LINK_UNT_TASKWK_SE_CD  : untTaskwkSeCd
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
            dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명
            
            util.Control.redraw(app, "grpSearch");
        }

    }, initValue);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
    
    var cmb4 = e.control;

    /* 2022-05-20 YOO.CHI.HOON */
    var cmb3 = app.lookup("cmb3"); // 대상자상태대분류

    // 대분류 값이 비어있을때는 대분류값을 선택안내 후 소분류 데이터셋을 리셋
    if (cmb3.value == null || cmb3.value == ""){
        util.Msg.alert(app, "대상자상태 대분류가 선택되지 않았습니다.", null, null, "대상자상태소분류");
        util.Control.reset(app, "cmb4");    
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange4(e){
    
    var cmb3 = e.control;
    
    /* 2022-05-20 YOO.CHI.HOON */
    
    var dsYngbgsSttsLclasSeCd = app.lookup("dsYngbgsSttsLclasSeCd"); // 청소년대분류구분코드 데이터셋
    var dsYngbgsSttsSclasSeCd = app.lookup("dsYngbgsSttsSclasSeCd"); // 청소년상태소분류구분코드 데이터셋
    var cmmnsCdValue   = dsYngbgsSttsLclasSeCd.getColumnData("CMMNS_CD_VALUE");    // 대분류 값 배열
    var upCmmnsCdValue = dsYngbgsSttsSclasSeCd.getColumnData("UP_CMMNS_CD_VALUE"); // 소분류 상위코드컬럼값 배열 
    
    util.Control.setValue(app, "cmb4", "");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    
    /** 
     * @type cpr.controls.ComboBox
     */
    //청소년상태 필터링
    var vsCmbVal  = app.lookup("cmb3").value;
    //var vcCmbSub  = app.lookup("cmb4");
    var vsDataSet = app.lookup("dsYngbgsSttsSclasSeCd");
    var cmbFilter = vsDataSet.setFilter("UP_CMMNS_CD_VALUE =="+"'"+vsCmbVal+"'");

    if(vsDataSet.getRowCount() == 0) {
        //청소년상태소분류가 0건인 경우 비활성화
        //vcCmbSub.enabled = false;
    } else {
        //청소년상태소분류 활성화
        //vcCmbSub.enabled = true;
    }
    //vcCmbSub.selectItem(0);
}

/*
 * "성과일괄등록" 버튼(btnInsert)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsertClick2(e){

    var btnInsert = e.control;

    var grdList = app.lookup("grdList");
    var idx     = grdList.getCheckRowIndices();
    if (!idx || idx.length == 0) {
        util.Msg.alert(app, "대상자를 선택 하세요.");
        return;
    }

    var arr = [];
    for(var i=0;i<idx.length;i++){
        arr.push(app.lookup("dsCaseInqList").getRowData(idx[i]));
    }

    var initValue = {
        caseInqList : arr,
        mdfcnButton : regButton
    }
    util.Dialog.open(app, "app/drmgs/case/caseOutcInsertPopup2", "성과일괄등록", 940, 760
    , function(e){
        doList();
    },initValue);    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv1SelectionChange(e){
    var lVal = app.lookup("cmbSvcLv1").value; 
    app.lookup("cmbSvcLv2").value = "";
    app.lookup("cmbSvcLv3").value = "";
    app.lookup("cmbSvcLv4").value = "";
    
    app.lookup("dsOutcCnM").setFilter("UP_CMMNS_CD_VALUE == '"+ lVal +"'");
    app.lookup("dsOutcCnS").setFilter("CMMNS_CD_VALUE == ''");
    app.lookup("dsOccpClSe").setFilter("CMMNS_CD_VALUE == ''");
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv2SelectionChange(e){
    var mVal = app.lookup("cmbSvcLv2").value; 
    app.lookup("cmbSvcLv3").value = "";
    app.lookup("cmbSvcLv4").value = "";
    
    app.lookup("dsOutcCnS").setFilter("UP_CMMNS_CD_VALUE == '"+ mVal +"'");
    app.lookup("dsOccpClSe").setFilter("CMMNS_CD_VALUE == ''");
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv3SelectionChange(e){
    var sVal = app.lookup("cmbSvcLv3").value; 
    app.lookup("cmbSvcLv4").value = "";
    
    app.lookup("dsOccpClSe").setFilter("UP_CMMNS_CD_VALUE == '"+ sVal +"'");
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;
    var dsCasePrgrsSttsSeCd = app.lookup("dsCasePrgrsSttsSeCd");
    dsCasePrgrsSttsSeCd.setFilter("UP_CMMNS_CD_VALUE == '" + cmb1.value + "'");
    if(dsCasePrgrsSttsSeCd.getRowCount() == 1){
        app.lookup("cmb13").selectItem(1);
    } else {
        app.lookup("cmb13").selectItem(0);
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput2Search(e){
    var comSearchInput2 = e.control;
    var appid       = "app/itgcms/syscmmn/popup/ClientMulti2";
    var headerTitle = "대상자검색";
    var width       = 1140;
    var height      =  760;
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;
        var dsTrprList = app.lookup("dsTrprList");
        var trprInfoNMList = "";
        if (!ValueUtil.isNull(voReturnVal)) {
            dsTrprList.clearData();
            for(var i=0; i < voReturnVal.getRowDataRanged().length; i++) {
                var rowDatas = voReturnVal.getRowDataRanged();
                dsTrprList.addRow();
                dsTrprList.setValue(i, "TRPR_INFO_NO", rowDatas[i]["TRPR_INFO_NO"]);
                if(ValueUtil.isNull(trprInfoNMList)){
                    trprInfoNMList = rowDatas[i]["TRPR_NM"];
                }else {
                    trprInfoNMList += "," + rowDatas[i]["TRPR_NM"];
                }
            }
            var voDsMap = app.lookup("dmSearch");
            voDsMap.setValue("TRPR_INFO_NM_LIST", trprInfoNMList);
            voDsMap.setValue("TRPR_NM_ENCPT", "");
            app.lookup("ipb2").enabled = false;
        } 
        
        util.Control.redraw(app, "grpSearch");
    });
}
