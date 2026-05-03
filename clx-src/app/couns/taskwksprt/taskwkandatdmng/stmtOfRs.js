/************************************************
 * @파일명 : stmtOfRs.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 10. 오후 2:20:46
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-10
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
			
			// cmnsinglefileuploadweb1에 바인딩된 정보를 바탕으로 DB에서 해당하는 데이터 가져오기
            app.lookup("cmnsinglefileuploadweb1").getFiles();
            
            // 서명첨부파일이 존재하면 서명사진 로드 존재하지 않으면 개인정보수정하기 버튼 visible=true
            var hasSignYn = app.lookup('dmSearch').getValue("ATCMFL_CNT");
            console.log("서명사진 존재 여부 ::: " + hasSignYn);
            var layoutgrp2 = app.lookup('grp2').getLayout(); //2개의 구획이 있음 - 사진/개인정보수정버튼
            if(hasSignYn=='1'){
                layoutgrp2.setColumnVisible(0, true);
                layoutgrp2.setColumnVisible(1, false);
                
            }else{
                layoutgrp2.setColumnVisible(0, false);
                layoutgrp2.setColumnVisible(1, true);
            }
            
			app.lookup("ipb1").focus();
		}
		
		app.lookup("grpData").redraw();
		
	});
}

/**
 * 데이터 저장
 */
function doSave(param){
	
	// 저장 서브미션 호출
	util.Submit.send(app, param + "", function(pbSuccess){
		if(pbSuccess){
			
			app.lookup('dmSearch').clear();
			app.lookup("dmDeleteIdx").clear();
			app.lookup("cmnsinglefileuploadweb1").removeAllFiles();
			app.lookup("cmnsinglefileupload2").removeAllFiles();
			app.lookup("cmnimageviewer1").removeAllViewImage();
			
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
	
	util.Submit.send(app, "subOnload", function(puSuccess) {

        doList();
	    
	});
}

/*
 * "등록" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
	var btn3 = e.control;
	
	// 유효성 Check
    if (!util.validate(app, "dti1")) return false;  // 작성일자
    if (!util.validate(app, "ipb1")) return false;  // 위반사항
    if (!util.validate(app, "txa1")) return false;  // 위반사유 및 향후계획
	
	
	util.Msg.confirm(app, "해당 내용을 등록하시겠습니까?", null, function(){
		var vcFile = app.lookup('cmnsinglefileupload2');
		if(vcFile.isFileModified()){
			vcFile.send(function(){
				doSave('subInsert');
			});
		}else{
			doSave('subInsert');
		}
	}, null, '등록 안내');
}

/*
 * "취소" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
	var btn2 = e.control;
	
	var vcSelectIdx = app.lookup("grd1").getSelectedRowIndex();
	console.log(vcSelectIdx);
	
	var vcRowData = app.lookup("dsList").getRowData(vcSelectIdx);
	console.log(vcRowData);
	
	var vcStofreIdx = app.lookup("dsList").getValue(vcSelectIdx, "STOFRE_SN");
    console.log(vcStofreIdx);
    	
	util.Msg.confirm(app, "해당 선택 항목을 삭제하시겠습니까?", null, function(){
		
		app.lookup('dmDeleteIdx').setValue('STOFRE_SN', vcStofreIdx);
		
		doSave('subDelete');
	}, null, '삭제 안내');
	
}

/*
 * "개인정보 수정하기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
	
	util.openMainMenu(app, "app/itgcms/sysmgmt/05_user/MemberInfoModify4", "내 정보 수정", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
          if (typeof pcEmb.isFloated == "function") {
              pcEmb.ready(function() {
                  pcEmb.setAppProperties({
                      "PARA_CN": "UPDATE"
                  });
              })
          } else {
              pcEmb.setAppProperties({
                  "PARA_CN": "UPDATE"
              });
          }
      });
	
	
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileuploadweb1FileChange(e){
    var cmnsinglefileuploadweb1 = e.control;
    
    var vaNewFile = cmnsinglefileuploadweb1.getFileList();
    app.lookup("cmnimageviewer1").addViewImage(vaNewFile);
}

/*
 * value-change 발생시 다음 컨트롤로 focus 이동 function
 */
function onCtrlValueChange(e){
    var vsCtrl = e.control;
    
    console.log(vsCtrl);
    console.log(vsCtrl.value);
    console.log(vsCtrl.id);
    
    vsCtrl.focusNext();

}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload2FileChange(e){
    var cmnsinglefileupload2 = e.control;
    
    app.lookup("btn3").focus();
}
