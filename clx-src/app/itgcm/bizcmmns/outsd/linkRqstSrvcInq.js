/************************************************
 * @파일명 : linkRqstSrvcInq.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 11. 14. 오후 1:20:24
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var instNo = util.Auth.getUserInfo(app, "INST_NO"); //기관번호
var deptCd = util.Auth.getUserInfo(app, "DEPT_CD"); //부서코드

var initInstNo = ""; /* 접속한 종사자의 전달받은 기관번호*/
var readOnly = "";

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    util.DataSet.clear(app, "dsList");

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
            
            
//            console.log(app.lookup("dsList").getRowDataRanged());
                        
            app.lookup("comGridTitle").rowCount = app.lookup("dmPage").getDatas().totalCount;
//            console.log(app.lookup("dmPage").getDatas().totalCount);
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {

    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    // 화면 목록 호출
    doList();
}

function sggSelect(cptvSeCd){

//    if (ValueUtil.isNull(cptvSeCd)) return;  // 시도구분코드

    var vcLv1Cmb = app.lookup("cmb_CTPV_NM");     // 시도콤보박스
    var vcLv2Cmb = app.lookup("cmb_STTY_EMD_NM"); // 읍면동콤보박스

    var sFilter = "value == ''";
    if(!ValueUtil.isNull(cptvSeCd)) {
        sFilter = sFilter + " || getValue('STDG_CD').indexOf('" + cptvSeCd + "') > -1";
    }

    vcLv2Cmb.setFilter(sFilter);
    // 시도구분코드 변경시 시군구 콤보 초기화
    vcLv2Cmb.putValue("");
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

    if(voInitValue){
        
        initInstNo = voInitValue.RQST_SRV_INST_ID;
        
        util.DataMap.setValue(app, "dmSearch", "INFO_SHAR_INST_ID", initInstNo);
        
        /* 복지자원조회용인경우*/        
        if(voInitValue.SELECT_BTN == "Y"){
            app.lookup("btnSelect").visible = false;
            readOnly = voInitValue.SELECT_BTN;
        }
    }

//    util.DataMap.setValue(app, "dmSearch", "SRCHWD_DIV", "002");
    util.DataMap.setValue(app, "dmSearch", "SRCHWD_DIV", "003");

    util.Submit.send(app, "subOnLoad", function(pbSuccess) {

        app.lookup("cmb1").selectItem(0);
        app.lookup("cmb2").selectItem(0);
        app.lookup("cmb3").selectItem(0);
        app.lookup("cmb4").selectItem(0);
        app.lookup("cmb7").selectItem(0);

        onCmb1SelectionChange();
        onCmb3SelectionChange();
        onCmb4SelectionChange();

//        util.Submit.send(app, "subSggEmdLoad", function(pbSuccess) {
//            if(pbSuccess) {
//                app.lookup("cmb_CTPV_NM")    .selectItem(0);
//                app.lookup("cmb_STTY_EMD_NM").selectItem(0); 
//
//                var newSelect = app.lookup("cmb_CTPV_NM").value;
//                sggSelect(newSelect);
//            }            
//        });
        util.Submit.send(app, "subSsgLoad", function(pbSuccess) {
            if(pbSuccess) {
                
                app.lookup("cmb_CTPV_CD").selectItem(0);
                app.lookup("cmb_CTPV_NM").selectItem(0);
                app.lookup("cmb_STTY_EMD_NM").selectItem(0); 

//                var newSelect = app.lookup("cmb_CTPV_NM").value;
//                sggSelect(newSelect);
            }            
        });
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputSearch(e){

    var comSearchInput = e.control;
    
    var detailUrl   = "app/itgcm/bizcmmns/popup/emdInqPop"
    var detailTitle = "시도/시군구 검색";

    util.Dialog.open(app, detailUrl, detailTitle, 700, 667, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var sPvsnMbdLoctnSggAdrgnCd  = "";
            var sPvsnMbdLoctnEmdAdrgnCdd = "";

            var sStdgCd    = voReturnVal["STDG_CD"];
            var sRgnNm     = voReturnVal["RGN_NM"];
            var sSttyEmdNm = voReturnVal["STTY_EMD_NM"];

            if(ValueUtil.isNull(sSttyEmdNm)) {
                sPvsnMbdLoctnSggAdrgnCd  = sStdgCd;
                sPvsnMbdLoctnEmdAdrgnCdd = "";
            } else {
                sPvsnMbdLoctnSggAdrgnCd  = sStdgCd.substring(0,5) + "00000";
                sPvsnMbdLoctnEmdAdrgnCdd = sStdgCd;
            }

            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("PVSN_MBD_LOCTN_SGG_ADRGN_CD", sPvsnMbdLoctnSggAdrgnCd);   //자원제공주체소재지시군구행정지역코드
            dmSearch.setValue("PVSN_MBD_LOCTN_EMD_ADRGN_CD", sPvsnMbdLoctnEmdAdrgnCdd);  //자원제공주체소재지읍면동행정지역코드
            dmSearch.setValue("RGN_STTY_EMD_NM"            , sRgnNm + " " + sSttyEmdNm); //자원제공주체소재지시군구행정지역코드

            console.log(app.lookup("dmSearch").getDatas().PVSN_MBD_LOCTN_SGG_ADRGN_CD);
            console.log(app.lookup("dmSearch").getDatas().PVSN_MBD_LOCTN_EMD_ADRGN_CD);
            
            util.Control.redraw(app, "grpSearch");
        }
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){

    var vsNewVal = app.lookup("cmb1").value;

    // 대분류 선택에 따른 하위 콤보 값 필터링
    app.lookup("cmb2").setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");    
    // 대분류 변경시 하위 콤보 초기화
    app.lookup("cmb2").putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
    
    var vsNewVal = app.lookup("cmb3").value;

    // 대분류 선택에 따른 하위 콤보 값 필터링
    app.lookup("cmb4").setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");    
    // 대분류 변경시 하위 콤보 초기화
    app.lookup("cmb4").putValue("");

    onCmb4SelectionChange();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
    
    var vsNewVal = app.lookup("cmb4").value;

    // 중분류 선택에 따른 하위 콤보 값 필터링
    app.lookup("cmb7").setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");    
    // 중분류 변경시 하위 콤보 초기화
    app.lookup("cmb7").putValue("");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    
    var dmSearch = app.lookup("dmSearch");
    if(ValueUtil.isNull(dmSearch.getValue("INFO_SHAR_INST_ID"))) {
        dmSearch.setValue("INFO_SHAR_INST_ID", instNo); //정보공유기관ID    
    }

    var voDsMapPage = app.lookup("dmPage");
    voDsMapPage.setValue("totalCount"  , 0); 
    voDsMapPage.setValue("pageRowCount", 20); 
    voDsMapPage.setValue("pageNo"      , 1);

    search();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){

    var comBtnSearch = e.control;

    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");
    util.DataMap.reset(app, "dmPage");

    onCmb1SelectionChange();
    onCmb3SelectionChange();
    onCmb4SelectionChange();

    // 2.검색조건 값 셋팅
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue("INFO_SHAR_INST_ID", initInstNo);
    voDsMap.setValue("SRCHWD_DIV", "003");

    var voDsMapPage = app.lookup("dmPage");
    voDsMapPage.setValue("totalCount"  , 0); 
    voDsMapPage.setValue("pageRowCount", 20); 
    voDsMapPage.setValue("pageNo"      , 1);

    sggSelect("");

    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4. 검색 그리드 데이터셋 클리어
    util.DataSet.clear(app, "dsList");
    app.lookup("comGridTitle").setAppProperty("rowCount", 0);

    util.Control.redraw(app, "grpData");

//    doList();
}

/*
 * 버튼(btnExpand)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnExpandClick(e){
    var btnExpand = e.control;
    
    // 조회 조건 그룹 보임 처리      
    var vcGrpSearchCont = app.lookup("grpSearch");
    var vcGrpData       = app.lookup("grpData");
    var vcBtnExpand     = app.lookup("btnExpand");    
    
    if (vcGrpSearchCont.getLayout().isRowVisible(5)) {
        vcGrpSearchCont.getLayout().setRowVisible(5, false);
        vcGrpSearchCont.getLayout().setRowVisible(6, false);
        vcGrpSearchCont.getLayout().setRowVisible(7, false);
        vcGrpSearchCont.getLayout().setRowVisible(8, false);
        vcGrpSearchCont.getLayout().setRowVisible(9, false);
        vcGrpSearchCont.getLayout().setRowVisible(10, false);
        vcGrpSearchCont.getLayout().setRowVisible(11, false);
        vcGrpSearchCont.getLayout().setRowVisible(12, false);
        vcBtnExpand.style.setClasses("btn-header-plus");
        
        app.lookup("dmSearch").setValue("MOHW_RSFR_SYS_SE_CD"     , null);
        app.lookup("dmSearch").setValue("SRVC_TYPE_SE_CD"         , null);
        app.lookup("dmSearch").setValue("MOHW_LFE_CYCL_SE_CD"     , null);
        app.lookup("dmSearch").setValue("MOHW_INDV_CHAR_SE_CD"    , null);
        app.lookup("dmSearch").setValue("MOHW_TROBL_CL_SE_CD"     , null);
        app.lookup("dmSearch").setValue("MOHW_TROBL_DGREE_SE_CD"  , null);
        app.lookup("dmSearch").setValue("MOHW_INCMEA_SCLSRT_SE_CD", null);
        app.lookup("dmSearch").setValue("MOHW_HOUSEH_TYPE_SE_CD"  , null);
        
    } else {
        vcGrpSearchCont.getLayout().setRowVisible(5, true);
        vcGrpSearchCont.getLayout().setRowVisible(6, true);
        vcGrpSearchCont.getLayout().setRowVisible(7, true);
        vcGrpSearchCont.getLayout().setRowVisible(8, true);
        vcGrpSearchCont.getLayout().setRowVisible(9, true);
        vcGrpSearchCont.getLayout().setRowVisible(10, true);
        vcGrpSearchCont.getLayout().setRowVisible(11, true);
        vcGrpSearchCont.getLayout().setRowVisible(12, true);
        vcBtnExpand.style.setClasses("btn-header-minus");
    }    
    
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        var vnHeight = vcGrpSearchCont.getActualRect().height;
        var voConst = {
            height: "calc(100% - " + (vnHeight + 90) + "px)"
        }
        vcGrpSearchCont.getParent().updateConstraint(vcGrpData, voConst);
    });    
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){

    var grdList = e.control;
    
    if(readOnly != "Y"){
        
        var pnRowIndex    = util.Grid.getIndex(app, "grdList");
        var selectRowData = util.Grid.getDataRow(app, "grdList", pnRowIndex).getRowData();
        
        var psTitle = "청소년안전망 제공서비스";
        var psMsgId = "복지부로 서비스 의뢰할 경우 청소년안전망 시스템에서 제공하는 서비스는 선택할 수 없습니다. 의뢰기관 유형을 확인하시기 바랍니다.";
        
        if("K001" == selectRowData["SRV_RQST_INST_TYP_DTL_CD"]){
            
            util.Msg.alert(app, psMsgId, null, function(){
                
            }, psTitle);
        }else{
            app.close(selectRowData);
        }
    }
}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){

    var btnSelect = e.control;

    var pnRowIndex = util.Grid.getIndex(app, "grdList");
    if(pnRowIndex == -1) {
        util.Msg.alert(app, "선택한 의뢰서비스가 없습니다.");
        return false;
    }
    
    if(readOnly != "Y"){
        
        var pnRowIndex    = util.Grid.getIndex(app, "grdList");
        var selectRowData = util.Grid.getDataRow(app, "grdList", pnRowIndex).getRowData();
        
        var psTitle = "청소년안전망 제공서비스";
        var psMsgId = "복지부로 서비스 의뢰할 경우 청소년안전망 시스템에서 제공하는 서비스는 선택할 수 없습니다. 의뢰기관 유형을 확인하시기 바랍니다.";
        
        if("K001" == selectRowData["SRV_RQST_INST_TYP_DTL_CD"]){
            
            util.Msg.alert(app, psMsgId, null, function(){
                
            }, psTitle);
            return false;
        }else{
            app.close(selectRowData);
        }
    }    

//    var selectRowData = util.Grid.getDataRow(app, "grdList", pnRowIndex).getRowData();
//    console.log(selectRowData);
//    app.close(selectRowData);
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    
    app.close();
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onComBtnSearchSearch();
    }
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){

    var comPageIndex1 = e.control;

    search();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_CTPV_CDSelectionChange(e){
    var cmb_CTPV_CD = e.control;
    
    var newSelect = e.newSelection;    

    var newVal = newSelect[0].value;
    var newLbl = newSelect[0].label;
    
    app.lookup("dmSearch").setValue("PVSN_MBD_LOCTN_SGG_ADRGN_CD", (newVal + "00000")); //자원제공주체소재지시군구행정지역코드    
    
    /* 세종특별자치시*/
    if(newVal == "36000"){
        app.lookup("dmSearch").setValue("PVSN_MBD_LOCTN_SGG_ADRGN_CD", ("36110" + "00000")); //자원제공주체소재지시군구행정지역코드    
    }
    
    app.lookup("dmSearch").setValue("CTPV_NM", newLbl);
    app.lookup("dmSearch").setValue("SGG_CD" , newVal);
    app.lookup("dmSearch").setValue("SGG_NM" , "");
    app.lookup("dmSearch").setValue("RGN_NM" , "");
    app.lookup("dmSearch").setValue("PVSN_MBD_LOCTN_EMD_ADRGN_CD" , "");
    
    var cmbCtpvCd = app.lookup("cmb_CTPV_CD");
    
    app.lookup("dsSggCodeList").clear();    /* 시군구데이터셋초기화*/
    app.lookup("dsEmdCodeList").clear();    /* 읍면동데이터셋초기화*/
    
    if(newVal == "36000"){
        app.lookup("subSsgLoad").action = '/isry/itgcm/bizcmmns/cmmns/selectDongInqOnLoad.do';
        app.lookup("cmb_CTPV_NM").enabled = false;
    }else{
        app.lookup("subSsgLoad").action = '/isry/itgcm/bizcmmns/cmmns/selectSsgInqOnLoad.do';
        app.lookup("cmb_CTPV_NM").enabled = true;
    }
    util.Submit.send(app, "subSsgLoad", function(pbSuccess) {
        if(pbSuccess) {
            
            app.lookup("cmb_CTPV_NM").selectItem(0); 
        }            
    }); 
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_CTPV_NMSelectionChange(e){
    var cmb_CTPV_NM = e.control;
    
    var newSelect = e.newSelection;    

    var newVal = newSelect[0].value;
    var newLbl = newSelect[0].label;
    
//    sggSelect(newVal);

    /* 2023-04-03 시군구 조회쿼리 변경*/
//    var ctpv_nm = app.lookup("dsSggCodeList").findFirstRow('SGG_CD ==' + cmb1Val).getValue("CTPV_NM");
//    var sgg_nm  = app.lookup("dsSggCodeList").findFirstRow('SGG_CD ==' + cmb1Val).getValue("SGG_NM");
//    app.lookup("dmSearch").setValue("CTPV_NM", ctpv_nm);
//    app.lookup("dmSearch").setValue("SGG_NM" , sgg_nm);
    
    if(newVal != null && newVal != ''){
        
        app.lookup("dmSearch").setValue("PVSN_MBD_LOCTN_SGG_ADRGN_CD", (newVal + "00000")); //자원제공주체소재지시군구행정지역코드
        app.lookup("dmSearch").setValue("RGN_NM" , newLbl);                                 //시도/시군구명(임시저장용 컬럼)
        app.lookup("dmSearch").setValue("SGG_CD" , newVal);                                 //콤보박스 화면용 컬럼 (자원제공주체소재지시군구행정지역코드)
        app.lookup("dmSearch").setValue("SGG_NM" , newLbl);                                 
        
        app.lookup("subSsgLoad").action = '/isry/itgcm/bizcmmns/cmmns/selectDongInqOnLoad.do';
        
        util.Submit.send(app, "subSsgLoad", function(pbSuccess) {
            if(pbSuccess) {
    //            app.lookup("cmb_CTPV_NM")    .selectItem(0);
                app.lookup("cmb_STTY_EMD_NM").selectItem(0); 
            }            
        });    
    }
    util.Control.redraw(app, "grpSearch");
    
//    console.log("자원제공주체소재지읍면동행정지역코드");
//    console.log(newVal);   
//    console.log(app.lookup("dmSearch").getValue("PVSN_MBD_LOCTN_SGG_ADRGN_CD"));       
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_STTY_EMD_NMSelectionChange(e){
    var cmb_STTY_EMD_NM = e.control;
    
    var newSelect = e.newSelection;    

    var newVal = newSelect[0].value;
    var newLbl = newSelect[0].label;
    
    app.lookup("dmSearch").setValue("PVSN_MBD_LOCTN_EMD_ADRGN_CD", newVal);     //자원제공주체소재지읍면동행정지역코드
//    app.lookup("dmSearch").setValue("PVSN_MBD_LOCTN_SGG_ADRGN_CD", null);     //자원제공주체소재지읍면동행정지역코드

    util.Control.redraw(app, "grpSearch");
    
//    console.log("자원제공주체소재지읍면동행정지역코드");
//    console.log(newVal);    
//    console.log(app.lookup("dmSearch").getValue("PVSN_MBD_LOCTN_EMD_ADRGN_CD"));        
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e){
    var grdList = e.control;
    
    
    var rowData = e.row.getRowData();
    var iCellIdx = e.cellIndex;
    
    var voInitValue = {"rowData" : rowData};    /* 의뢰서비스기관ID*/ 
    
    if(iCellIdx == 9){
        
        util.Dialog.open(app, "app/itgcm/bizcmmns/outsd/linkRqstSrvcDetail", "제공서비스 상세보기", 1060, 760, function(e){
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                
            }
        }, voInitValue);        
        
        }        
}
