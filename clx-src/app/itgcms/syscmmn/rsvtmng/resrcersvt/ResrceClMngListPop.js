/************************************************
 * @파일명 : ResrceClMngListPop.js
 * @프로그램명 :  
 * @작성자 : Kim.Seong.Ok
 * @작성일자: 2022. 8. 29.
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var userId = "";    //로그인 사용자 아이디

var instNo = "";    //로그인 사용자 기관번호

var enfsnNo = "";   //로그인 사용자 종사자번호

// 단위업무구분코드
// EX) 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04) 외
var untTaskwkSeCd = "";

// 자원분류관리고유번호
var resrceClMngEsntalNo = "";

// 신규 자원 저장 여부(저장한경우 : 부모 리스트 갱신)
var resrceSaveYn = "";

var popTitle = "시설및물품 종류 관리 상세";

var viewType = ""

//=================================================================================
// [Function]
//================================================================================= 	
/**
 * 초기화
 */
function reset(){
    
    // 자원대분류구분 select box 초기화
    app.lookup("cmb2").selectItem(0);
        
    // 검색 입력값 초기화
    app.lookup("ipbExcnInstNm").value = "";
    app.lookup("ipbExcnInstNm").text = "";
    
    
}


/**
 * 초기 설정
 */
function init(){
    
    
    var voInitValue = app.getHostProperty("initValue");
        
        
    userId = voInitValue["userId"];
    instNo = voInitValue["instNo"];
    enfsnNo = voInitValue["enfsnNo"];
    
    // 단위업무구분코드
    // 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04) 외 다수
    untTaskwkSeCd = voInitValue["untTaskwkSeCd"];
    
    
    util.DataMap.setValue(app, "dmUserInfo", "INST_NO", instNo);
    util.DataMap.setValue(app, "dmUserInfo", "USER_ID", userId);
    util.DataMap.setValue(app, "dmUserInfo", "ENFSN_NO", enfsnNo);
    util.DataMap.setValue(app, "dmUserInfo", "UNT_TASKWK_SE_CD", untTaskwkSeCd);
    
        
    
    // 조회 버튼 클릭               
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click"); 
    
            
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    // 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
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
 * 자원분류관리 상세 팝업 호출
 */
function openResrceClMngDtlPop(){
    
    var initValue = {
        userId:userId,
        instNo:instNo,
        enfsnNo:enfsnNo,
        untTaskwkSeCd : untTaskwkSeCd,
        resrceClMngEsntalNo : resrceClMngEsntalNo,
        viewType : viewType
    }
    
    
    util.Dialog.open(app, "app/itgcms/syscmmn/rsvtmng/resrcersvt/ResrceClMngDtlPop", popTitle , 740, 275, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
           
            resrceSaveYn = returnValue;
            
            doList(resrceSaveYn);
        }
              
    }, initValue);   
}


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            reset();
            init();
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGridBeforeInsert(e){
    var comBtnGrid = e.control;
    e.preventDefault();
    
    // 등록인 경우 resrceClMngEsntalNo 빈값 채번
    resrceClMngEsntalNo = "";
    viewType = "CREATE";
    
    
    openResrceClMngDtlPop();
}

/*
 * 버튼(btnDetail)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
//function onBtnDetailClick(e){
//    var btnDetail = e.control;
//    
//    // 그리드에 선택한 row 심리검사예약관리번호 추출 전달
//    var voDsList = app.lookup("dsList");
//    var vnRowIdx = util.Grid.getIndex(app, "grdList2");
//    
//    // 상담실고유번호
//    cscEsntalNo = app.lookup("dsList").getValue(vnRowIdx, "RESRCE_CL_MNG_ESNTAL_NO");
//    
//    
//    viewType = "READ";
//    // 상세 보기 팝업 오픈
//    openCscRegPopup(viewType, taskwkSeCd, cscEsntalNo);
//    
//}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    console.log(util.DataMap.getValue(app, "dmSearchParam", "RESRCE_CL_MNG_LCLAS_SE_CD"));
    console.log(util.DataMap.getValue(app, "dmSearchParam", "SEARCH_KEY"));
    console.log(util.DataMap.getValue(app, "dmSearchParam", "SEARCH_DATA"));
    
    doList();
}


/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    if(resrceSaveYn == "save"){
        app.close(resrceSaveYn);
    }else{
        app.close();
    }
    
}



/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdList2CellClick(e){
    var grdList2 = e.control;
    e.preventDefault();
    
    // 그리드에 선택한 row 자원분류관리고유번호 추출
    var dsList = app.lookup("dsList");
    var selectedRowIdx = util.Grid.getIndex(app, "grdList2");
    
    // 팝업 오픈
    resrceClMngEsntalNo = app.lookup("dsList").getValue(selectedRowIdx, "RESRCE_CL_MNG_ESNTAL_NO");
    viewType = "READ";
    
    console.log("resrceClMngEsntalNo = " + resrceClMngEsntalNo);
    
    openResrceClMngDtlPop();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    reset();
    init();
}
