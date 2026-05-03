/************************************************
 * @파일명 : srvcGrPvsnPop.js
 * @프로그램명 :  
 * @작성자 : Lee.Seung.Yeon
 * @작성일자: 2022. 9. 5. 오후 7:21:25
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                         // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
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
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var voInitValue = app.getHostProperty("initValue");
    var voDsMap     = app.lookup("dmSearch");
    
    if(voInitValue){
        voDsMap.setValue("UNT_TASKWK_SE_CD", voInitValue["UNT_TASKWK_SE_CD"]); // 단위업무구분코드
    }

    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {});

    //화면로드시 검색영역 날짜설정
    voDsMap.setValue("SRVC_PVSN_BGNG_YMD", vsToday.substr(0, 6)+"01"); //현재년월1일
    voDsMap.setValue("SRVC_PVSN_END_YMD" , vsToday.substr(0, 6)+"30"); //현재년월말일

    if ("Y" != voInitValue["SRVC_EXCN_BIZ_CHC_PSBLTY_YN"]) {
        util.Grid.hideColumn(app, "grdList", "SRVC_EXCN_BIZ_NM");
    }

    util.Control.redraw(app, "grpSearch");

    doList();
}

/*
 * "확인" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){
    
    var selectRowData = null;
    var rowIdx        = util.Grid.getIndex(app, "grdList");                        // 그리드의 현재 선택된 행의 인덱스(Index)
    if(rowIdx > -1) {
        selectRowData = util.Grid.getDataRow(app, "grdList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환    
    }

    app.close(selectRowData);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){

    // 조회조건 선택 값 초기화 
    util.Group.clear(app, "grpSearch");
    
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue("SRVC_PVSN_BGNG_YMD", vsToday.substr(0, 6)+"01"); //현재년월1일
    voDsMap.setValue("SRVC_PVSN_END_YMD" , vsToday.substr(0, 6)+"30"); //현재년월말일
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){

    app.close();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    
    var grdList = e.control;
    
    var selectRowData = null;
    var rowIdx        = util.Grid.getIndex(app, "grdList");                        // 그리드의 현재 선택된 행의 인덱스(Index)
    if(rowIdx > -1) {
        selectRowData = util.Grid.getDataRow(app, "grdList", rowIdx).getRowData(); // rowIdx의 GridRow객체를 반환    
    }

    app.close(selectRowData);
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onComBtnSearch1Search();
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    
    var btnClose = e.control;
    
    app.close();
}
