/************************************************
 * @파일명 : fbdnwdReg.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 14. 오후 5:05:40
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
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
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdList")) return false;
	
//	var isEmpty = app.lookup("ipbPrwoNm");
//	if(isEmpty.value == ""){
//	   // util.Msg.notify(app, "ISRY-INF-M000");
//	   // if((isEmpty=="") || (isEmpty == null)){
//	   util.Msg.alert(app, "공백이 입력되었습니다.");
//	   //util.Msg.notify(app, "INF-M000","공백이 입력되었습니다.","DANGER");
//	   return false;
//	}
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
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
    util.Control.redraw(app, "grpSearch");
    util.Control.redraw(app, "grpFltBtns");
}

/*
 * "삭제" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var vcGrdList = app.lookup("grdList");
    
    //vcGrdList.getSelectedRow().getIndex();
    var vnSeltRowIdx = util.Grid.getIndex(app, "grdList");
    
    //예/아니오 Confirm 메시지를 보여준다
    util.Msg.confirm(app,"삭제하시겠습니까?",null,function(){
        // 확인버튼 클릭
        vcGrdList.deleteRow(vnSeltRowIdx);
        alert("삭제됨");
    },function(){
        // 취소버튼 클릭
        return false;
    }); 
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e){
    var comBtnGrid1 = e.control;
    
    var vnRowIdx = util.Grid.getIndex(app, "grdList"); // 인덱스 번호 획득
    
    var voUserID = util.Auth.getUserInfo(app, "WRITER_ID"); // 로그인 ID 획득
    // YYYY-MM-DD HH24MISS
    var vsSysDate = moment().format("YYYY-MM-DD HH:mm:ss");
    alert(vsSysDate); // 날짜
   
    app.lookup("dsList").setValue(vnRowIdx, "FRST_RGTR_ID", voUserID); // 로그인 ID
    app.lookup("dsList").setValue(vnRowIdx, "FRST_REG_DT", vsSysDate); // 추가 버튼을 눌렀을 때 시간
    
    // , ISRY_APP.SA_FN_GET_NAME(B.FRST_RGTR_ID) AS FRST_RGTR_NM ==> 사용자 ID를 집어넣으면 사용자 이름을 반환해준다.
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert2(e){
    var comBtnGrid1 = e.control;
    
//    var vnRowIdx = util.Grid.getIndex(app, "grdList");
//    app.lookup("dsList").setValue(vnRowIdx, "WRITER_NM", util.Auth.getUserInfo(app, "USER_NM"));
//    app.lookup("dsList").setValue(vnRowIdx, "WRITER_ID", util.Auth.getUserInfo(app, "USER_ID"));
//    app.lookup("dsList").setValue(vnRowIdx, "REG_DT", moment().format('YYYY년 MM월 DD일 HH:MM:SS')); // 추가 버튼을 눌렀을 때 시간
    var ctrl = app.lookup('ipbPrwoNm').readOnly = false;
    
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid1Delete(e){
    var comBtnGrid1 = e.control;
    
    var vcGrdList = app.lookup("grdList");
    var vnSeltRowIdx = vcGrdList.getSelectedRow().getIndex() // 선택한 인덱스 값 얻기
    // vcGrdList.getSelectedRow().getIndex()
    // util.Grid.getIndex(app, "grdList");
    console.log(vnSeltRowIdx);

    vcGrdList.selectRows(vnSeltRowIdx - 1);
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
	var btn3 = e.control;
	doSave();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    app.lookup("dmSearch").clear();
    app.lookup("grp5").redraw();
    doList();
}
