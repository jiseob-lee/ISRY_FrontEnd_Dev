/************************************************
 * @파일명 : BbseumList.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 27. 오후 4:37:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Cha.Yoon.Hee
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {String} pbIsSave 저장여부(재조회)
 */
function selectMdiItem(pnItemId, pbIsSave) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
//    if (pnItemId == 1 && pbIsSave) {
    if (pnItemId == 1 ) {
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
    
    var voRowData = app.lookup("grdBoardList").getSelectedRow().getRowData();
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
        
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    if (psType == "BRDCREATE") { // 신규
        voDmDtlParam.setValue("NUM", 1);
        
    } else {
//      console.log(util.DataSet.getValue(app, "dsBoardList", vnRowIdx, "BBSCTT_ESNTAL_NO"));
        console.log("RPLYREAD32222 NNO ====>"+voDsBoardList.getValue(vnRowIdx, "NNO"));
        voDmDtlParam.setValue("BBSCTT_ESNTAL_NO", voDsBoardList.getValue(vnRowIdx, "BBSCTT_ESNTAL_NO"));
        voDmDtlParam.setValue("RETE_ESNTAL_NO", voDsBoardList.getValue(vnRowIdx, "RETE_ESNTAL_NO"));
        voDmDtlParam.setValue("NUM", voDsBoardList.getValue(vnRowIdx, "NUM"));
        voDmDtlParam.setValue("NNO", voDsBoardList.getValue(vnRowIdx, "NNO"));
        console.log("RPLYREAD RETE_ESNTAL_NO====>"+voDsBoardList.getValue(vnRowIdx, "RETE_ESNTAL_NO"));
    }
    
    // 상세화면의 함수를 호출하여 데이터 전달
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        console.log("RPLYREAD32224====>"+voDsBoardList.getValue(vnRowIdx, "RETE_ESNTAL_NO"));
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
        }
    });
    
    // 게시판 작성 탭 이동
    selectMdiItem(2);
}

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

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "컨텐츠관리" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    ///ISRY_FrontEnd/clx-src/app/couns/constt/medscsnntabrd/cnttMngListPopup.clx
    util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbseumcnttMngListPopup", "이음 컨텐츠 관리", 1500, 740, function(){
        
    });
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    util.Submit.send(app, "subOnLoad", function(){
        app.lookup("dmTime").setValue("startDate", moment().format("YYYY0101"));
        app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
        util.Control.redraw(app, "grpSearch");
    	app.lookup("cmb1").selectItem(0);
    	doList();
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    var comBtnSearch1 = e.control;
    doList();
}



/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e){
    var comBtnGrid1 = e.control;
    setDtlType("BRDCREATE");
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
 * "초기화" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    app.lookup("dmSearchParam").clear();
    app.lookup("dmTime").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("cmb1").selectItem(0);
    
    util.Control.redraw(app, "grpSearch");
    doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e){
    var grdBoardList = e.control;
    
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    var voDsBoardList = app.lookup("dsBoardList");
    var num = voDsBoardList.getValue(vnRowIdx, "NUM");
    if(num == 1){   //게시글일때
        setDtlType("BRDREAD");
    }else{          //답글일때
        setDtlType("RESREAD");
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb13SelectionChange(e){
    var cmb13 = e.control;
    
    app.lookup("cmb14").value = "";
    app.lookup("cmb15").value = "";
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb14SelectionChange(e){
    var cmb14 = e.control;
    
    app.lookup("cmb15").value = "";
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb16SelectionChange(e){
    var cmb16 = e.control;
    
    app.lookup("cmb17").value = "";
    
}

exports.evdyDscsnList = evdyDscsnList;
/*
 * 관리자 - 일일상담배정표에서 글번호의 click 이벤트 발생 시 호출 되는 함수
 * 작성자 : Jeong.Won.Je
 */
function evdyDscsnList(param) {
    
    // 일일상담 배정표에서 받아온 파라미터 와 고정 값
    var boardNo = param.BoardEumNo;
    var psType = "BRDREAD";
    var Num = "1";
    
    console.log("관리자 - 일일상담 배정표에서 넘어온 boardNo == " + boardNo);
    
    var vcEmbDtl = app.lookup("embDtl");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    // 상세화면에 넘길 파라미터
    voDmDtlParam.setValue("BBSCTT_ESNTAL_NO", boardNo);
    voDmDtlParam.setValue("NUM", Num);

    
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