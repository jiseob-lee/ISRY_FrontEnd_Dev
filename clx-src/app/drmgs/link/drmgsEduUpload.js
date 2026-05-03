/************************************************
 * @파일명 : drmgs_ofcdcupload_gr.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 5. 17. 오후 4:24:30
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Cha.Yoon.Hee
 * - 수정 : 2022. 6. 2. Cha.Yoon.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    var objDsMap = app.lookup("dmSearch");
    
    util.DataSet.clear(app, "dsList");

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            util.Control.redraw(app, "grpData");

            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
    
//	//조회 서브미션 호출
//	util.Submit.send(app, "subList", function(pbSuccess){
//		if(pbSuccess) {
//			if(psStatus == "save"){
//				//갱신된 데이터가 조회되었습니다.
//				util.Msg.notify(app, "INF-M005");
//			}else{
//				//조회되었습니다.
//				util.Msg.notify(app, "INF-M001");
//			}
//		}
//	});
}

/**
 * 데이터 저장 서브미션 호출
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
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
	
//	// 화면 구성시 필요한 데이터 조회
//	util.Submit.send(app, "subOnload", function(pbSuccess){
//		if(pbSuccess){
//			
//		}
//	});
	
}

/*
 * "※" 아웃풋(opt6)에서 value-change 이벤트 발생 시 호출.
 * Output의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onOpt6ValueChange(e){
    var opt6 = e.control;
    
}

/*
 * "엑셀업로드" 버튼(btnInsert2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsert2Click(e){
    var btnInsert2 = e.control;
    var grd = app.lookup("grdList");
    if (grd.rowCount > 0) {
        util.Msg.confirm(app, "하단 업로드 목록에 자료가 존재합니다. 다시 엑셀 파일을 업로드 하시겠습니까?", null, function() {
            console.log("엑셀업로드111 ::::::::::::::: ");
            app.lookup("fileinput1").openFileChooser();
        });
    } else {
        console.log("엑셀업로드222 ::::::::::::::: ");
        app.lookup("fileinput1").openFileChooser();
    }
}

/*
 * 파일 인풋에서 value-change 이벤트 발생 시 호출.
 * FileInput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onFileinput1ValueChange(e) {
    var fileinput1 = e.control;
    // 선택된 파일을 반환합니다.
    var fileObj = fileinput1.file;
    if (fileObj == null) {
        util.Msg.alert(app, "선택된 파일이 없습니다.");
        return;
    }
    
    var submit = app.lookup("subUpload");
    // 전송 시 추가로 전달되는 파라미터에 파일을 추가합니다.
    submit.addFileParameter("F_EXCEL", fileObj);
    util.Submit.send(app, submit.id, function(pbSuccess) {
        if (pbSuccess) {
            //별도 그리드용 데이터셋을 생성하여 받아온 데이터와 매핑작업을 진행한다
            
            util.Control.redraw(app, "optRowCount");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 complete 이벤트 발생 시 호출.
 * 자료내려받기 완료 후 발생 이벤트
 */
function onComBtnExcelUpload1Complete(e){
    
    var comBtnExcelUpload1 = e.control;
    
    console.log("엑셀업로드버튼 000::::::::::::::: ");
    
    console.log("엑셀업로드버튼 111::::::::::::::: " + app.lookup("dsExcelUpload").getRowCount() );
    console.log("엑셀업로드버튼 222::::::::::::::: " + app.lookup("grdExcel").getContentRowCount() );
    

    app.lookup("dsExcelUpload").copyToDataSet(app.lookup("dsList"));
    
//    util.Submit.send(app, "subExcelUploadSave", function(pbSuccess) {
//                if(pbSuccess) {
//                    console.log("엑셀업로드 성공 ::::::::::::::: ");
//                    doList("save");
//                }
//            });
}

