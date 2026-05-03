/************************************************
 * @파일명 : CscListPop.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 26. 오후 8:23:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();


// 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
// 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
var taskwkSeCd = ""

var userId = ""
var instNo = ""

// 상담실고유번호
var cscEsntalNo = "";


// 신규 상담실 저장 여부
var saveYn = "";

var popTitle = "";

var viewType = ""

//=================================================================================
// [Function]
//================================================================================= 	

function setDtlTaskwkSeView() {
    
    
    var taskwkSeNm = "";
    
    console.log("taskwkSeCd = " + taskwkSeCd);
    
    //청소년상담복지센터(CYS-NET : U02), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
    if(taskwkSeCd == "U02"){
        
        taskwkSeNm = "상담실 ";
        
    }else if(taskwkSeCd == "U04"){
        
        taskwkSeNm = "쉼터 ";
    }
    
    
    popTitle = taskwkSeNm + "목록";
    
    if (viewType == "CREATE") { // 신규 등록
    
       popTitle = taskwkSeNm + "등록";
       
    } else if (viewType == "READ") { // 상세 진입
       
              
       popTitle = taskwkSeNm + "상세";
    }
    
    
    app.lookup("comGridTitle").title = taskwkSeNm + "목록";
    app.lookup("grdList2").fieldLabel = taskwkSeNm + "목록";
        
    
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
 * 상담실 등록 팝업 호출
 */
function openCscRegPopup(viewType, taskwkSeCd, cscEsntalNo){
    
    
    var initValue = {
        cscEsntalNo : cscEsntalNo,
        viewType : viewType,
        taskwkSeCd : taskwkSeCd,
        userId:userId,
        instNo:instNo
    }
    
    
    util.Dialog.open(app, "app/itgcms/syscmmn/schdlrsvtmng/cscaltmnt/CscRegPop", popTitle , 740, 360, function(/*cpr.events.CUIEvent*/ e){
        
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
           // 조회 조건 초기화 정책 체크 필요.
            doList(returnValue);
            saveYn = returnValue;
            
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
    
    var voInitValue = app.getHostProperty("initValue");
        
    // 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
    // 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
    taskwkSeCd = voInitValue["taskwkSeCd"];
    userId = voInitValue["userId"];
    instNo = voInitValue["instNo"];
    
    util.DataMap.setValue(app, "dmUserInfo", "INST_NO", instNo);
    util.DataMap.setValue(app, "dmUserInfo", "USER_ID", userId);
    util.DataMap.setValue(app, "dmUserInfo", "TASKWK_SYS_SE_CD", taskwkSeCd);
        
    
    // select box 초기값 셋팅
    app.lookup("cmb1").selectItem(0);
    
    setDtlTaskwkSeView();
    
    // 조회 버튼 클릭               
    util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");      


}

/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGridBeforeInsert(e){
    var comBtnGrid = e.control;
    e.preventDefault();
    
    // 등록인 경우 cscEsntalNo, indexSn 는 빈값
    cscEsntalNo = "";
    viewType = "CREATE";
    
    openCscRegPopup(viewType, taskwkSeCd, cscEsntalNo);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    doList();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    if(saveYn == "save"){
        app.close(saveYn);
    }else{
        app.close();
    }
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdList2RowDblclick(e){
    var grdList2 = e.control;
    
    // 그리드에 선택한 row 심리검사예약관리번호 추출 전달
    var voDsList = app.lookup("dsList");
    var vnRowIdx = util.Grid.getIndex(app, "grdList2");
    
    // 상담실고유번호
    cscEsntalNo = app.lookup("dsList").getValue(vnRowIdx, "CSC_ESNTAL_NO");
    
    
    viewType = "READ";
    // 상세 보기 팝업 오픈
    openCscRegPopup(viewType, taskwkSeCd, cscEsntalNo);
    
}
