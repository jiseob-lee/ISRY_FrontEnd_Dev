/************************************************
 * @파일명 : emdInqPop.js
 * @프로그램명 :  
 * @작성자 : Kwon.Min.Seo
 * @작성일자: 2022. 10. 14. 오후 4:32:44
 * @수정로그 : 
 * [일자, 수정자] 내용 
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
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }

            util.Control.redraw(app, "grpData");
        }
    });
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
    
    // 파라메터 가져오기
    var voInitValue = app.getHostProperty("initValue");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {

        app.lookup("cmb_CTPV_NM")    .selectItem(0);
        app.lookup("cmb_STTY_EMD_NM").selectItem(0);

        onCmb_CTPV_NMSelectionChange();

        if (voInitValue) {

            var voDsMap = app.lookup("dmSearch");

//            voDsMap.setValue("SGG_CD" , voInitValue["SGG_CD"]);  // 시군구코드
//            voDsMap.setValue("STDG_CD", voInitValue["STDG_CD"]); // 법정동코드
        }

        util.Control.redraw(app, "grpSearch");

//        doList();
        
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;

    util.DataSet.clear(app, "dsEmdInqList");

    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){

    var comBtnSearch = e.control;
    
    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");

    onCmb_CTPV_NMSelectionChange();

    // 2 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");
    
    // 3. 검색 그리드 데이터셋 클리어
    util.DataSet.clear(app, "dsEmdInqList");
    app.lookup("TitleSsg").setAppProperty("rowCount", 0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_CTPV_NMSelectionChange(e){

    var newSelect = app.lookup("cmb_CTPV_NM").value;

    sggSelect(newSelect);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_SGG_NMSelectionChange(e){

    var cmb_SGG_NM = e.control;

    var vcStdgCd = app.lookup("dmSearch").getValue("STDG_CD");

//    console.log(cmb_SGG_NM.value);
}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){

    var btnSelect = e.control;

    var pnRowIndex    = util.Grid.getIndex(app, "grdEmdList");
    var selectRowData = util.Grid.getDataRow(app, "grdEmdList", pnRowIndex).getRowData();
    
//    console.log(selectRowData);
    app.close(selectRowData);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdSggListRowDblclick(e){

    var grdSggList = e.control;
    
    var pnRowIndex    = util.Grid.getIndex(app, "grdEmdList");
    var selectRowData = util.Grid.getDataRow(app, "grdEmdList", pnRowIndex).getRowData();
    
//    console.log(selectRowData);
    app.close(selectRowData);
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick3(e){
    
    var btnClose = e.control;

    app.close();
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onComBtnSearchSearch();
    }
}
