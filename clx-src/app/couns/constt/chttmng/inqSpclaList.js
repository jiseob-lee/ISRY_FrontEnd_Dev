/************************************************
 * @파일명 : inqSpclaList.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 4. 20. 오전 9:34:35
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-07
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
//	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
		}
	});
}

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {String} pbIsSave 저장여부(재조회)
 */
function selectMdiItem(pnItemId, pbIsSave) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
    if (pnItemId == 1 && pbIsSave) {
        doList("save");
    }
}
exports.selectMdiItem = selectMdiItem;

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 */
function setDtlType(psType) {
    
    var vcEmbDtl = app.lookup("embDtl");
    var voDsBoardList = app.lookup("dsBoardList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    //voDmDtlParam.setValue("NTABRD_ESNTAL_NO", msBoardId);
    
    if (psType == "CREATE") { // 신규
        
        var voUserNm = util.Auth.getUserInfo(app, "USER_NM");
        voDmDtlParam.setValue("FRST_RGTR_NM", voUserNm);
        
    } else if (psType == "READ") {
        
        var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
        
        console.log("RowData[" + vnRowIdx + "] :", voDsBoardList.getRow(vnRowIdx).getRowData());
        
        voDmDtlParam.setValue("SPCLA_MNG_TRPR_SN", voDsBoardList.getValue(vnRowIdx, "SPCLA_MNG_TRPR_SN"));
        voDmDtlParam.setValue("CLIENA_ID", voDsBoardList.getValue(vnRowIdx, "CLIENA_ID"));                  // 내담자아이디
        voDmDtlParam.setValue("CNSLTNT_ID", voDsBoardList.getValue(vnRowIdx, "CNSLTNT_ID"));                // 상담자아이디
        console.log("dmDtlParam : ", app.lookup("dmDtlParam").getDatas());   
        console.log("voDmDtlParam : ", voDmDtlParam.getDatas());
    }
    
    // 상세화면의 함수를 호출하여 데이터 전달
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
        }
    });
    
    // 게시판 작성 탭 이동
    selectMdiItem(2);
}

function setDtlCrud(psType){
    
    if(psType == "READ"){
        
        util.Control.setVisible(app, true, "btnSave");
        util.Control.setVisible(app, false, "btnList");
        
    } else if(psType == "UPDATE"){
        
        util.Control.setVisible(app, false, "btnSave");
        util.Control.setVisible(app, true, "btnList");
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
	
    doList();
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
	doList();
}

/*
 * "등록" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    setDtlType("CREATE");
    setDtlCrud("UPDATE");
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange2(e){
    var comPageIndex = e.control;
    doList();
}


/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e){
    var grdBoardList = e.control;
    
    setDtlType("READ");
    setDtlCrud("UPDATE");
}

/*
 * "목록" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click2(e){
    //console.log("목록버튼 클릭 테스트!!");
    var vcEmbDtl = app.lookup("embDtl");
    var voEmpApp = vcEmbDtl.getEmbeddedAppInstance();
    
    //selectMdiItem(1, voEmpApp.getAppProperty("mbIsSave"));
    selectMdiItem(1, true);
    setDtlCrud("READ");
}