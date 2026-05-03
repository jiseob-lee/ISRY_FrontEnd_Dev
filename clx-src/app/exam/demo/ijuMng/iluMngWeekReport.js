/************************************************
 * @파일명 : rainbowSchool.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 1. 12. 오전 9:50:22
 * @수정로그 : 
 * [일자, 수정자] 내용 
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
 * 화면 CRUD에 따른 기능 처리
 * @param {"CREATE" | "UPDATE" |"READ"} psType 게시글 상세 조회 타입
 */
function setCrud(psType){
    
    if(psType == "UPDATE"){
        util.Control.setReadOnly(app, false, "grpData");
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        
    } else if(psType == "READ"){
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        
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
	
//	// 화면 구성시 필요한 데이터 조회
//	util.Submit.send(app, "subOnload", function(pbSuccess){
//		if(pbSuccess){
//		    // 서비스 실행사업 콤보박스 공통코드 조회
//		    
//		    //TODO 아래 임시로 구현된 교육기간 초기값 적용 (현재일 + 7일)
//		   
//		}
//	});

    // 교육기간 초기값 임시적용 (현재일 + 7일)
    var vcDateRangePicker = app.lookup("cmnDateRangePicker");
    // 시작일 초기값은 컴포넌트에서 현재일자를 받아옴(바인딩된 데이터맵의 defaultValue = Today)
    // 현재 화면에서 현재일자를 받아와서 넣어줘도 가능함 moment().format("YYYYMMDD")
    var vsStartDate = vcDateRangePicker.startDate; 
	var vsEnddate = moment(vsStartDate).add(7, "day").format("YYYYMMDD"); // 종료일 초기값은 시작일 +7일
	
	vcDateRangePicker.endDate = vsEnddate;	
}


/*
 * 사용자 정의 컨트롤에서 range-before-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 before-value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDateRangePickerRangeBeforeValueChange2(e){
    var cmnDateRangePicker = e.control;
    
    var vsStartDate = e.userData["startDate"];
    var vsEndDate   = e.userData["endDate"];
   
    // 두 날짜 사이의 차이 계산(diff) moment.js 구글링
    var vnDayDuration = moment(vsEndDate).diff(moment(vsStartDate), "days");
    
    if(vnDayDuration > 7){
        util.Msg.alert(app, "시작일자로 부터 최대 7일까지 조회 가능합니다.");
        // 이후 이벤트 동작 중단 처리
        e.preventDefault();
    }
}

/*
 * 사용자 정의 컨트롤에서 add-file 이벤트 발생 시 호출.
 */
function onCmnMultifileUpload1AddFile(e){
    var cmnMultifileUpload1 = e.control;   
    var vaNewFile = e.files;
    
    if (vaNewFile.length == 0) return false;
    
    // 조회시 파일을 업로드 할경우 
    // app.lookup("cmnMultifileUpload1").getFiles(); 로 해당하는 첨부파일들을 전부 파일업로드 컨트롤에 업로드합니다.
    // 이 후 var files = app.lookup("cmnMultifileUpload1").getFileList()로 파일을 가져와서
    // app.lookup("cmnImageViewer").addViewImage(files); 뷰어 이미지에 등록합니다.
    
    // 화면에 미리보기될 이미지 파일을 추가합니다. 전체 파일중 이미지 파일만 뷰어에 등록됩니다. 
    app.lookup("cmnImageViewer").addViewImage(vaNewFile);
}

/*
 * 사용자 정의 컨트롤에서 remove-file 이벤트 발생 시 호출.
 * 파일을 삭제 후 발생하는 이벤트입니다.
 */
function onCmnMultifileUpload1RemoveFile(e){
    var cmnMultifileUpload1 = e.control;
    var vaNewFile = e.files;
    
    app.lookup("cmnImageViewer").removeViewImage(vaNewFile);
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    setCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    setCrud("READ");
}


