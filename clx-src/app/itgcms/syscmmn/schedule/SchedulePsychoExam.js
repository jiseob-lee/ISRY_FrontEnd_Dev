/************************************************
 * @파일명 : SchedulePsychoExam.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 26. 오후 8:17:27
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


var searchKey = "";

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
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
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
 * 팝업 호출
 * @param {"CREATE" | "READ"} type 팝업 타입
 */
function openDailyPopup(taskwkSeCd, searchKey){
    
    
    var voRowData = null;
    
    voRowData = searchKey;
    
    var popTitle = "날짜별 심리검사 예약현황 보기";
    
    
    
    var initValue = {
        searchKey : voRowData,
        taskwkSeCd : taskwkSeCd
    }
    
    
    util.Dialog.open(app, "app/itgcms/syscmmn/schedule/SchedulePsychoExamDaily", popTitle , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
            //doList(returnValue);
            
        }
              
    }, initValue);   
}



/**
 * 팝업 호출
 * @param {"CREATE" | "READ"} type 팝업 타입
 */
function openDetailPopup(type, taskwkSeCd, searchKey){
    
    
    var voRowData = null;
    
    
    var popTitle = "";
    
    if (type == "CREATE") { // 신규 등록
    
       popTitle = "심리검사예약등록";
       voRowData = "";
       
    } else if (type == "READ") { // 상세 진입
       
       
       voRowData = searchKey;
       
       popTitle = "심리검사예약상세";
    }
    
    
    var initValue = {
        searchKey : voRowData,
        type : type,
        taskwkSeCd : taskwkSeCd
    }
    
    
    util.Dialog.open(app, "app/itgcms/syscmmn/schedule/SchedulePsychoExamDetail", popTitle , 940, 450, function(/*cpr.events.CUIEvent*/ e){
        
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
            //doList(returnValue);
            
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
            
            // 업무구분(해당업무 진입 메뉴 구분) > 변경될 수 있음. 정책 최종 확인 필요.
            // 청소년상담복지센터(CYS-NET : U02), 학교밖청소년지원센터(꿈드림 : U03), 청소년쉼터(청소년쉼터 행정지원시스템 : U04)
            taskwkSeCd = util.DataMap.getValue(app, "dmInitInfo", "taskwkSeCd");
            
            if(taskwkSeCd == null || taskwkSeCd == ""){
                
                taskwkSeCd = "";
            }
            
            // 서버 년월일 기본값 적용(현재년도)
            var vsSysDate = util.DataMap.getValue(app, "dmInitInfo", "strSysDate");

            // 서비스 년도 기본값 적용(현재년도)
            util.DataMap.setValue(app, "dmSearchParam", "strStartDate", vsSysDate);
            util.DataMap.setValue(app, "dmSearchParam", "strEndDate", vsSysDate);


            // 대상구분 select box 초기값 셋팅
            //util.Control.setValue(app, "cmb1", "00");
            app.lookup("cmb1").selectItem(0);
            
            // 조회조건 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
            util.Control.redraw(app, "grpSearch");
            
            // 조회 버튼 클릭               
//            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
	
}




/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearchParam");
}





/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGridBeforeInsert2(e){
    var comBtnGrid = e.control;
    
    e.preventDefault();
    
    // 등록인 경우 searchKey는 빈값으로 셋팅
    searchKey = "";
    
    openDetailPopup("CREATE", taskwkSeCd, searchKey);
    
}

/*
 * "날짜별 심리검사 예약 현황 보기 - 팝업후 날짜를 선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    // 등록인 경우 searchKey는 빈값으로 셋팅
    searchKey = "";
    
    openDailyPopup(taskwkSeCd, searchKey);
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e){
    var btnSearch = e.control;
    //alert("조회");
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    // 그리드에 선택한 row 집단연계지원관리번호 추출 전달
    var voDsList = app.lookup("dsList");
    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    // 임시 > INTERVENTION_NUMBER
    var searchKey = app.lookup("dsList").getValue(vnRowIdx, "INTERVENTION_NUMBER");
    
    
    // 상세 보기 팝업 오픈
    openDetailPopup("READ", taskwkSeCd, searchKey);
}
