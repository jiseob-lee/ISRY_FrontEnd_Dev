/************************************************
 * @파일명 : linkInstInq.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 11. 14. 오후 1:19:57
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var instNo = util.Auth.getUserInfo(app, "INST_NO"); //기관번호
var deptCd = util.Auth.getUserInfo(app, "DEPT_CD"); //부서코드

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
            
            app.lookup("comGridTitle").rowCount = app.lookup("dmPage").getDatas().totalCount;            
            
            util.Msg.notify(app, "INF-M001");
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
        util.DataMap.setValue(app, "dmSearch", "INFO_SHAR_INST_ID", voInitValue.RQST_SRV_INST_ID);
    }

    util.DataMap.setValue(app, "dmSearch", "SRCHWD_DIV", "001");

    util.Submit.send(app, "subSggEmdLoad", function(pbSuccess) {
        if(pbSuccess) {
            app.lookup("cmb_CTPV_NM")    .selectItem(0);
            app.lookup("cmb_STTY_EMD_NM").selectItem(0); 

            var newSelect = app.lookup("cmb_CTPV_NM").value;
            sggSelect(newSelect);
        } 
        
    app.lookup("cmb_CTPV_NM").focus();    
                   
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

            util.Control.redraw(app, "grpSearch");
        }
    });    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch2Search(e){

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
function onComBtnSearch2Clear(e){

    var comBtnSearch2 = e.control;

    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");
    util.DataMap.reset(app, "dmPage");

    // 2.검색조건 값 셋팅
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue("SRCHWD_DIV", "001");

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
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){

    var grdList = e.control;

    var pnRowIndex    = util.Grid.getIndex(app, "grdList");
    var selectRowData = util.Grid.getDataRow(app, "grdList", pnRowIndex).getRowData();

//    console.log(selectRowData);
    app.close(selectRowData);    
}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){

    var btnSelect = e.control;

    var pnRowIndex = util.Grid.getIndex(app, "grdList");
    if(pnRowIndex == -1) {
        util.Msg.alert(app, "선택 대상이 존재하지 않습니다.");
        return false;
    }

    var selectRowData = util.Grid.getDataRow(app, "grdList", pnRowIndex).getRowData();

//    console.log(selectRowData);
    app.close(selectRowData);    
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
        onComBtnSearch2Search();
    }
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){

    search();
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

    app.lookup("dmSearch").setValue("PVSN_MBD_LOCTN_SGG_ADRGN_CD", (newVal + "00000")); //자원제공주체소재지시군구행정지역코드
    app.lookup("dmSearch").setValue("RGN_NM" , newLbl);                                 //시도/시군구명(임시저장용 컬럼)
    app.lookup("dmSearch").setValue("SGG_CD" , newVal);                                 //콤보박스 화면용 컬럼 (자원제공주체소재지시군구행정지역코드)

    sggSelect(newVal);

    util.Control.redraw(app, "grpSearch");
    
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

    util.Control.redraw(app, "grpSearch");
}
