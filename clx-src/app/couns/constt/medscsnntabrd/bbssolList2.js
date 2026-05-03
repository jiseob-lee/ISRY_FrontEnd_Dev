/************************************************
 * @파일명 : BbssolList.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 26. 오후 4:51:18
 * @수정로그 : Cha.Yoon.Hee
 * [일자, 수정자] 내용
 * - 디자인 : Cha.Yoon.Hee 
 * - 디자인 : Kim.Myeong.Hee 2022-07-21
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 * @param {String} pbIsSave 저장여부(재조회)
 */ //    selectMdiItem
function selectMdiItem(pnItemId, pbIsSave) {
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
    if (pnItemId == 1) {
        doList("save");
    }
}
exports.selectMdiItem = selectMdiItem;
//      selectMdiItem = selectMdiItem

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 */
function setDtlType(psType) {
    
    // 임베디드앱
    var vcEmbDtl = app.lookup("embDtl");
    
    var voDsBoardList = app.lookup("dsBoardList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    
    // 상세전달 파라미터 초기화
    voDmDtlParam.clear();
    
    if (psType == "BRDCREATE") { // 신규
        voDmDtlParam.setValue("NUM", 1);
        
    } else {
        voDmDtlParam.build(voDsBoardList.getRowData(vnRowIdx));
        console.log("voDmDtlParam ::: " + voDmDtlParam.getDatas().NUM);
        console.log("voDmDtlParam.BBSCTT_ESNTAL_NO ::: " + voDmDtlParam.getDatas().BBSCTT_ESNTAL_NO);
        console.log("voDmDtlParam ::: " + voDmDtlParam.getDatas().BBSCTT_TYPE_SE_CD);
        console.log("voDmDtlParam.RETE_ESNTAL_NO ::: " + voDmDtlParam.getDatas().RETE_ESNTAL_NO);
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

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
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
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    var comBtnSearch1 = e.control;
    
    // 조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
    doList();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    var dmSearchParam = app.lookup("dmSearchParam");
    var userName = userInfo["USER_NM"];
    var userGroupAuthrt = userInfo["GROUP_AUTHRT_SE_CD"];
    
    // 그룹권한구분코드 340(기관-담당자)
    if (userGroupAuthrt == "340")
        dmSearchParam.setValue("CNSLTNT_NM_ENCPT", userName);
    
    app.lookup("dmTime").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("grpSearch").redraw();
    
    util.Submit.send(app, "subOnLoad", function() {
        app.lookup("cmb1").selectItem(0);
        doList();
    });
    
    //조회 서브미션 호출
    // util.Submit.send(app, "subOnLoad", function(pbSuccess){
    //     if(pbSuccess) {
    //         console.log("onloadRoleCd::"+util.DataMap.getValue(app, "dmRoleCd", "loginRoleCd"));     
    //         doList();
    //     }
    // });
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e) {
    var comBtnGrid1 = e.control;
    setDtlType("BRDCREATE");
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e) {
    var comPageIndex1 = e.control;
    doList();
}

/*
 * "초기화" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    app.lookup("dmSearchParam").clear();
    app.lookup("dmTime").setValue("startDate", moment().format("YYYYMM01"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("grpSearch").redraw();
    doList();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdBoardListRowDblclick(e) {
    var grdBoardList = e.control;
    
    var voDsBoardList = app.lookup("dsBoardList");
    
    var vnRowIdx = util.Grid.getIndex(app, "grdBoardList");
    
    // num 값 ▷ '1' : 게시글(원글) / '2' : 답글
    var num = voDsBoardList.getValue(vnRowIdx, "NUM");
    console.log("num의 값은 ? " + num);
    
    // 현재 시점에서는 의미가 없음. Why? 게시글로 들어가든 답글로 들어가든 보여지는 화면이 똑같기 때문이다. - 2023.04.05
    /*
     * if (num == 1) {
     *     setDtlType("BRDREAD");
     * } else {
     *     setDtlType("RESREAD");
     * }
     */
    setDtlType("READ");
}

/*
 * "컨텐츠관리" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var btn2 = e.control;
    util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbsssolcnttMngListPopup", "솔로봇 컨텐츠 관리", 1500, 740, function() {
        
    });
}

exports.evdyDscsnList = evdyDscsnList;
/*
 * 관리자 - 일일상담배정표에서 글번호의 click 이벤트 발생 시 호출 되는 함수
 * 작성자 : Jeong.Won.Je
 */
function evdyDscsnList(param) {
    
    // 일일상담 배정표에서 받아온 파라미터 와 고정 값
    var boardNo = param.SolrobotNo;
    var psType = "BRDREAD";
    var Num = "1";
    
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

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear2(e) {
    var comBtnSearch1 = e.control;
    app.lookup("dmSearchParam").clear();
    
    var dmSearchParam = app.lookup("dmSearchParam");
    var userName = userInfo["USER_NM"];
    var userGroupAuthrt = userInfo["GROUP_AUTHRT_SE_CD"];
    
    // 그룹권한구분코드 340(기관-담당자)
    if (userGroupAuthrt == "340")
        dmSearchParam.setValue("CNSLTNT_NM_ENCPT", userName);
    
    app.lookup("dmTime").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmTime").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("grpSearch").redraw();
    doList();
}