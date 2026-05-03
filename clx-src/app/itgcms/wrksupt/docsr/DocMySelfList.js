/************************************************
 * @파일명 : DocMySelfList.js
 * @프로그램명 :  
 * @작성자 : Song.Tae.Soo
 * @작성일자: 2022. 5. 13. 오후 5:13:57
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Kim.Myeong.Hee 2022-07-28
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
//=================================================================================
// [Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    /*공통 서비스 호출 (공통코드, 현재일자)*/
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("dmSearchParam").setValue("strSearchKey", "tit");
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
            // doList();
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    doList();
}

function doList(psStatus) {
    
    // 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    var str = app.lookup("dmSearchParam").getValue("strSearchData");
    
    if(1000 < str.length) {
        util.Msg.alert(app, "검색 값이 너무 큽니다.");
        return;   
    }
    
    util.Submit.send(app, "subList", function(pbSuccess){
        
        if (pbSuccess) {
            //갱신된 데이터가 조회되었습니다.
            util.Msg.notify(app, "INF-M005");
        } else {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");
        }
    });
    
}



/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 */
function setDtlType(psType) {
    
    var vcEmbApp = app.lookup("embApp");
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    if (psType == "CREATE") { // 신규
       // 초기화 할 값. 
       voDmDtlParam.setValue("DOCS_TYPE_CD", "S"); // 수발신 구분 코드 P (POST) : 발신 , R : 수신 , S : 내게쓴 문서함.
    } else if (psType == "READ") { // 상세 진입
    
       var rowIndex = util.Grid.getIndex(app, "grdList");
       
       voDmDtlParam.setValue("INO_DOC_ESNTAL_NO", voDsList.getValue(rowIndex, "INO_DOC_ESNTAL_NO"));
       voDmDtlParam.setValue("IOBX_SE_CD", voDsList.getValue(rowIndex, "IOBX_SE_CD"));
       voDmDtlParam.setValue("DOCS_TYPE_CD", "S"); // 수발신 구분 코드 P (POST) : 발신 , R : 수신 , S : 내게쓴 문서함.
    }
    vcEmbApp.ready(function() {
        var voEmpApp = vcEmbApp.getEmbeddedAppInstance();
        if (voEmpApp.hasAppMethod("setDtlData")) {
            voEmpApp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
        } 
    	
    });
    
	// 게시판 작성 탭 이동.
    selectMdiItem(2);
}

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {String} pbIsSave 저장여부(재조회)
 */
function selectMdiItem(pnItemId, pbIsSave) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
    if (pnItemId == 1) {
        app.lookup("grpFltBtns").visible = true;
    } else if (pnItemId == 2) {
        app.lookup("grpFltBtns").visible = false;
    } else if (pnItemId == 3) {
        app.lookup("grpFltBtns").visible = false;
    }
    
    if (pnItemId == 1 && pbIsSave) {
        doList("save");
    }
}
exports.selectMdiItem = selectMdiItem;

/*
 * "문서쓰기" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    setDtlType("CREATE");
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    var dmSearch = app.lookup("dmSearchParam");
    
    dmSearch.setValue("strSearchKey", "tit");
    dmSearch.setValue("strSearchData", "");
    
    app.lookup("grpSearchContents").redraw();
}

/*
 * 그리드에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onGrdListDblclick(e){
    var grdList = e.control;
    
    if (e.cellIndex == 0) return;
    setDtlType("READ");
    
}
